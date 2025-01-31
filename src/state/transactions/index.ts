import { Address, Hash } from 'viem'
import { getAccount, sendTransaction, waitForTransactionReceipt, writeContract } from 'wagmi/actions'

import { FINAL_STALE_TIME, PENDING_STALE_TIME, TRANSACTIONS_KEY } from '@/state/transactions/constants'
import {
  isFinalStatus,
  isPendingStatus,
  Transaction,
  TransactionStatus,
  TransactionStore,
} from '@/state/transactions/types'
import { queryClient, wagmiConfig } from '@/wallets/rainbowkit'

import {
  checkContractCallLimits,
  estimateGasWithBuffer,
  findOptimalChunkSize,
  removeTransaction,
  setupTransactionCleanup,
  updateTransactionState,
} from './utils'

const DEBUG = true // Toggle this to enable/disable debug logs

const debugLog = (...args: any[]) => {
  if (DEBUG) {
    console.log(...args)
  }
}

// Setup automatic cleanup of stale transactions
setInterval(() => {
  const now = Date.now()

  queryClient.setQueryData<TransactionStore>(TRANSACTIONS_KEY, old => {
    if (!old?.transactions) return { transactions: {} }

    const updatedTransactions: Record<string, Transaction> = {}

    Object.entries(old.transactions).forEach(([id, tx]) => {
      const age = now - tx.timestamp

      // Keep transactions that haven't exceeded their stale time
      if (isFinalStatus(tx.status)) {
        if (age <= FINAL_STALE_TIME) {
          updatedTransactions[id] = tx
        }
      } else if (isPendingStatus(tx.status)) {
        if (age <= PENDING_STALE_TIME) {
          updatedTransactions[id] = tx
        }
      }
    })

    return { transactions: updatedTransactions }
  })
}, 1000) // Check every second

/**
 * Initializes the transaction state and provides error handling utilities.
 * This is an internal helper function used by both send and write transaction flows.
 *
 * @param {Object} params - The initialization parameters
 * @param {string} params.id - Unique identifier for the transaction
 * @param {string} params.method - The method name being called
 * @param {any[]} [params.args] - Arguments passed to the method
 * @param {Address} [params.contractAddress] - The contract address being interacted with
 * @param {string} [params.title] - Human-readable title for the transaction
 * @param {string} [params.description] - Detailed description of the transaction
 *
 * @returns {Object} Utility functions for error handling and cleanup
 * @returns {Function} .handleError - Handles signature rejection and other errors
 * @returns {Function} .cleanup - Removes the temporary transaction state
 *
 * @internal
 */
const initializeTransaction = ({
  id,
  method,
  args,
  contractAddress,
  title,
  description,
}: {
  id: string
  method: string
  args?: any[]
  contractAddress?: Address
  title?: string
  description?: string
}) => {
  updateTransactionState(id, {
    status: 'request_signature',
    method,
    args,
    contractAddress,
    title,
    description,
  })

  return {
    handleError: (error: Error) => {
      updateTransactionState(id, {
        status: 'signature_rejected',
        error: error.message,
      })
      throw error
    },
    cleanup: () => removeTransaction(id),
  }
}

/**
 * Monitors a transaction's progress from submission to confirmation.
 * Handles transaction replacement (speedup/cancel) and updates transaction state accordingly.
 *
 * @param {Object} params - The transaction parameters
 * @param {Hash} params.hash - The transaction hash to monitor
 * @param {string} params.method - The method name being called
 * @param {any[]} [params.args] - Arguments passed to the method
 * @param {Address} [params.contractAddress] - The contract address being interacted with
 * @param {string} [params.title] - Human-readable title for the transaction
 * @param {string} [params.description] - Detailed description of the transaction
 *
 * @returns {Promise<TransactionReceipt>} The final transaction receipt
 *
 * @internal
 */
const watchTransaction = async ({
  hash,
  method,
  args,
  contractAddress,
  title,
  description,
}: {
  hash: Hash
  method: string
  args?: any[]
  contractAddress?: Address
  title?: string
  description?: string
}) => {
  debugLog('🔄 Watching transaction:', {
    hash,
    method,
    title,
  })

  // Update state with hash
  updateTransactionState(hash, {
    hash,
    status: 'submitted',
    method,
    args,
    contractAddress,
    title,
    description,
  })

  // Wait for confirmation
  try {
    const receipt = await waitForTransactionReceipt(wagmiConfig, {
      hash,
      onReplaced: replacement => {
        debugLog('🔁 Transaction replaced:', {
          oldHash: hash,
          newHash: replacement.transaction.hash,
          reason: replacement.reason,
        })

        // Clean up the old transaction before updating with new hash
        removeTransaction(hash)

        updateTransactionState(replacement.transaction.hash, {
          hash: replacement.transaction.hash,
          status: 'pending',
          method,
          args,
          contractAddress,
          title,
          description,
        })
      },
    })

    const status = receipt.status === 'success' ? 'confirmed' : 'failed'
    debugLog(`✅ Transaction ${status}:`, {
      hash,
      blockNumber: receipt.blockNumber,
      gasUsed: receipt.gasUsed.toString(),
    })

    // Update final status
    updateTransactionState(hash, {
      status,
      blockNumber: receipt.blockNumber,
    })

    // If the transaction failed, remove it after a short delay
    if (status === 'failed') {
      setTimeout(() => removeTransaction(hash), 5000)
    }

    return receipt
  } catch (error) {
    debugLog('❌ Transaction watch failed:', {
      hash,
      error: error.message,
    })

    // Clean up the transaction on error
    removeTransaction(hash)
    throw error
  }
}

/**
 * Sends and monitors a raw transaction with full state management.
 * Includes automatic gas estimation with safety buffer.
 *
 * Features:
 * - Full transaction lifecycle management
 * - Automatic gas estimation with safety buffer
 * - User-friendly status updates
 * - Error handling with descriptive messages
 * - Support for transaction replacement/speedup
 *
 * @param {Object} params - The transaction parameters
 * @param {Address} params.to - The recipient address
 * @param {string} params.data - The transaction calldata
 * @param {bigint} [params.value] - The amount of native currency to send
 * @param {Address} params.account - The sending account address
 * @param {string} [params.title] - Human-readable title for the transaction
 * @param {string} [params.description] - Detailed description of the transaction
 *
 * @returns {Promise<TransactionReceipt>} The final transaction receipt
 *
 * @throws {Error} If the transaction fails or is rejected
 */
export const sendAndWatchTransaction = async ({
  to,
  data,
  value,
  account,
  title,
  description,
}: {
  to: Address
  data: string
  value?: bigint
  account: Address
  title?: string
  description?: string
}) => {
  debugLog('📤 Preparing transaction:', {
    to,
    title,
    value: value ? value.toString() : '0',
  })

  const { chainId } = getAccount(wagmiConfig)
  if (!chainId) {
    throw new Error('Missing chainId')
  }

  const transactionId = `${to}-send-${Date.now()}`
  const { handleError, cleanup } = initializeTransaction({
    id: transactionId,
    method: 'sendTransaction',
    contractAddress: to,
    title,
    description,
  })

  try {
    // Estimate gas with buffer using existing utility
    const gasLimit = await estimateGasWithBuffer({
      address: to,
      account,
      chainId,
      data,
    })

    debugLog('⛽ Gas estimation:', {
      gasLimit: gasLimit?.toString(),
      to,
      title,
    })

    const hash = await sendTransaction(wagmiConfig, {
      account,
      to,
      data,
      value,
      ...(gasLimit && { gas: gasLimit }),
    }).catch(handleError)

    debugLog('📝 Transaction submitted:', {
      hash,
      title,
    })

    cleanup()
    return await watchTransaction({
      hash,
      method: 'sendTransaction',
      contractAddress: to,
      title,
      description,
    })
  } catch (error: any) {
    debugLog('❌ Transaction failed:', {
      to,
      title,
      error: error.message,
    })

    updateTransactionState(transactionId, {
      status: 'error',
      error: error.message,
    })
    throw error
  }
}

/**
 * Executes and monitors a contract interaction with automatic gas optimization and chunking.
 *
 * Key Features:
 * 1. Automatic Gas Optimization
 *    - Estimates gas with safety buffer
 *    - Prevents common gas-related failures
 *
 * 2. Transaction Chunking
 *    - Automatically splits large operations into manageable chunks
 *    - Maintains data relationships between chunked arrays
 *    - Shows progress (e.g., "Transaction 2/5")
 *
 * 3. State Management
 *    - Full transaction lifecycle tracking
 *    - Handles speedup/cancellation
 *    - Provides user-friendly status updates
 *
 * Common Use Cases:
 * - Large batch operations (claims, approvals)
 * - Complex DeFi interactions
 * - Any contract calls that might hit gas limits
 *
 * @param {Object} params - The contract interaction parameters
 * @param {Address} params.address - The contract address
 * @param {any} params.abi - The contract ABI
 * @param {string} params.functionName - The function to call
 * @param {any[]} params.args - The function arguments
 * @param {string} [params.title] - Human-readable title for the transaction
 * @param {string} [params.description] - Detailed description of the transaction
 *
 * @returns {Promise<TransactionReceipt>} The final transaction receipt
 *
 * @throws {Error} If the transaction fails or is rejected
 *
 * @example
 * ```ts
 * // Basic usage
 * const receipt = await writeAndWatchContract({
 *   address: tokenContract,
 *   abi: erc20ABI,
 *   functionName: 'approve',
 *   args: [spender, amount],
 *   title: 'Approve Token',
 *   description: 'Approving USDC for trading'
 * })
 *
 * // With automatic chunking
 * const receipt = await writeAndWatchContract({
 *   address: rewardsContract,
 *   abi: rewardsABI,
 *   functionName: 'claimMultipleRewards',
 *   args: [epochIds, rewardTypes],  // Large arrays will be automatically chunked
 *   title: 'Claim Rewards',
 *   description: 'Claiming rewards from multiple epochs'
 * })
 * ```
 */
export const writeAndWatchContract = async ({
  address,
  abi,
  functionName,
  args,
  value,
  title,
  description,
}: {
  address: Address
  abi: any
  functionName: string
  args: any[]
  value?: bigint
  title?: string
  description?: string
}) => {
  debugLog('📤 Preparing contract call:', {
    address,
    functionName,
    title,
  })

  const { chainId, address: account } = getAccount(wagmiConfig)

  if (!chainId || !account) {
    throw new Error('Missing chainId or account')
  }

  // Check if we need to split based on gas estimation
  const { needsSplit, reason, estimatedGas } = await checkContractCallLimits({
    address,
    abi,
    functionName,
    args,
    chainId,
    account,
  })

  debugLog('🔍 Transaction analysis:', {
    needsSplit,
    reason,
    estimatedGas: estimatedGas?.toString(),
    functionName,
    title,
  })

  // If the first argument is an array and we need to split, automatically chunk it
  if (needsSplit && Array.isArray(args[0])) {
    const bribes = args[0]
    const tokens = args[1] // Assuming tokens array is the second argument
    const otherArgs = args.slice(2)

    debugLog('📦 Preparing to chunk transaction:', {
      totalItems: bribes.length,
      functionName,
      title,
    })

    // Create chunks that maintain the relationship between bribes and tokens
    const makeArgs = (chunk: any[]) => {
      const indices = chunk.map((_, i) => i)
      return [indices.map(i => bribes[i]), indices.map(i => tokens[i]), ...otherArgs]
    }

    const chunkSize = await findOptimalChunkSize({
      items: bribes,
      address,
      abi,
      functionName,
      makeArgs,
      chainId,
      account,
    })

    const totalChunks = Math.ceil(bribes.length / chunkSize)
    debugLog('🔢 Chunking details:', {
      chunkSize,
      totalChunks,
      functionName,
      title,
    })

    // Process in chunks
    for (let i = 0; i < bribes.length; i += chunkSize) {
      const chunk = bribes.slice(i, i + chunkSize)
      const chunkNumber = Math.floor(i / chunkSize) + 1

      debugLog(`\n🔄 Starting chunk ${chunkNumber}/${totalChunks}:`, {
        itemsInChunk: chunk.length,
        startIndex: i,
        endIndex: i + chunk.length,
        functionName,
        title,
      })

      const chunkArgs = makeArgs(chunk)
      await writeAndWatchContract({
        address,
        abi,
        functionName,
        args: chunkArgs,
        title: totalChunks > 1 ? `${title} (${chunkNumber}/${totalChunks})` : title,
        description: totalChunks > 1 ? `${description} (Batch ${chunkNumber} of ${totalChunks})` : description,
      })

      debugLog(`✅ Completed chunk ${chunkNumber}/${totalChunks}`)
    }

    debugLog('\n🎉 All chunks processed successfully:', {
      totalChunks,
      totalItems: bribes.length,
      functionName,
      title,
    })

    return
  }

  const transactionId = `${address}-${functionName}-${Date.now()}`
  const { handleError, cleanup } = initializeTransaction({
    id: transactionId,
    method: functionName,
    args,
    contractAddress: address,
    title,
    description,
  })

  try {
    // Estimate gas
    const gasLimit = await estimateGasWithBuffer({
      address,
      abi,
      functionName,
      args,
      account,
      chainId,
      value,
    })

    debugLog('⛽ Gas estimation:', {
      gasLimit: gasLimit?.toString(),
      functionName,
      title,
    })

    const hash = await writeContract(
      wagmiConfig,
      // @ts-ignore
      {
        address,
        abi,
        functionName,
        args,
        chainId,
        account,
        value,
        ...(gasLimit && { gas: gasLimit }),
      },
    ).catch(handleError)

    debugLog('📝 Contract call submitted:', {
      hash,
      functionName,
      title,
    })

    cleanup()
    return await watchTransaction({
      hash,
      method: functionName,
      args,
      contractAddress: address,
      title,
      description,
    })
  } catch (error: any) {
    debugLog('❌ Contract call failed:', {
      address,
      functionName,
      title,
      error: error.message,
    })

    updateTransactionState(transactionId, {
      status: 'error',
      error: error.message,
    })
    throw error
  }
}

/**
 * Converts a transaction status to a human-readable message.
 *
 * @param {TransactionStatus} status - The transaction status
 * @returns {string} A user-friendly status message
 *
 * @example
 * ```ts
 * const message = getTransactionStatusText('pending')
 * console.log(message) // "Transaction pending..."
 * ```
 */
export const getTransactionStatusText = (status: TransactionStatus): string => {
  switch (status) {
    case 'request_signature':
      return 'Waiting for signature...'
    case 'signature_rejected':
      return 'Signature rejected'
    case 'submitted':
      return 'Transaction submitted'
    case 'pending':
      return 'Transaction pending...'
    case 'confirmed':
      return 'Transaction successful'
    case 'failed':
      return 'Transaction failed'
    case 'error':
      return 'Error occurred'
    default:
      return 'Unknown status'
  }
}

// Initialize cleanup on module load
setupTransactionCleanup()

export * from './types'
