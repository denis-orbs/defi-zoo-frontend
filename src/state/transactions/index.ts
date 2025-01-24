import { Address } from 'viem'
import { getAccount, waitForTransactionReceipt, writeContract } from 'wagmi/actions'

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
 * Handles contract write transactions with automatic chunking for gas-heavy operations.
 *
 * This system automatically handles complex transactions that might exceed gas limits
 * by splitting them into smaller, manageable chunks. It's particularly useful for:
 *
 * 1. Claiming Historical Rewards
 *    - When claiming rewards from multiple epochs
 *    - When processing extensive historical data
 *
 * 2. Batch Operations
 *    - Multiple token approvals
 *    - Multiple reward claims
 *    - Batch transfers or swaps
 *
 * How it works:
 * 1. Estimates gas for the full transaction
 * 2. If gas > 12M, and first argument is an array:
 *    - Finds optimal chunk size through binary search
 *    - Splits operation into multiple transactions
 *    - Maintains relationships between related arrays
 *    - Shows progress in UI (e.g., "Claim Rewards (2/5)")
 *
 * @example
 * ```ts
 * // Single call that might get split into multiple transactions
 * await writeAndWatchContract({
 *   address: rewardContract,
 *   abi: rewardABI,
 *   functionName: 'claimMultipleRewards',
 *   args: [
 *     bribeAddresses,    // Will be chunked if needed
 *     tokenAddresses,    // Will be chunked in sync with bribeAddresses
 *     accountId          // Stays the same for all chunks
 *   ],
 *   title: 'Claim Rewards',
 *   description: 'Claiming accumulated rewards'
 * })
 * ```
 *
 * Important Notes:
 * 1. Only works when first argument is an array
 * 2. Maintains relationships between related arrays in args
 * 3. Each chunk requires separate user confirmation
 * 4. Progress is shown in transaction titles/descriptions
 * 5. Gas estimation failures trigger automatic chunking
 *
 * Common Error Prevention:
 * - "Bribes/Tokens length !=" - Ensures related arrays stay in sync
 * - "Gas estimation failed" - Automatically triggers chunking
 * - "Transaction exceeds block gas limit" - Prevented by chunking
 */
export const writeAndWatchContract = async ({
  address,
  abi,
  functionName,
  args,
  title,
  description,
}: {
  address: Address
  abi: any
  functionName: string
  args: any[]
  title?: string
  description?: string
}) => {
  const { chainId, address: account } = getAccount(wagmiConfig)

  if (!chainId || !account) {
    throw new Error('Missing chainId or account')
  }

  // Check if we need to split based on gas estimation
  const { needsSplit } = await checkContractCallLimits({
    address,
    abi,
    functionName,
    args,
    chainId,
    account,
  })

  // If the first argument is an array and we need to split, automatically chunk it
  if (needsSplit && Array.isArray(args[0])) {
    const bribes = args[0]
    const tokens = args[1] // Assuming tokens array is the second argument
    const otherArgs = args.slice(2)

    // Create chunks that maintain the relationship between bribes and tokens
    const makeArgs = (chunk: any[]) => {
      const indices = chunk.map((_, i) => i)
      return [indices.map(i => bribes[i]), indices.map(i => tokens[i]), ...otherArgs]
    }

    const chunkSize = await findOptimalChunkSize({
      items: bribes, // Use bribes array length as reference
      address,
      abi,
      functionName,
      makeArgs,
      chainId,
      account,
    })

    const totalChunks = Math.ceil(bribes.length / chunkSize)

    // Process in chunks
    for (let i = 0; i < bribes.length; i += chunkSize) {
      const chunk = bribes.slice(i, i + chunkSize)
      const chunkNumber = Math.floor(i / chunkSize) + 1
      const chunkArgs = makeArgs(chunk)

      await writeAndWatchContract({
        address,
        abi,
        functionName,
        args: chunkArgs,
        title: totalChunks > 1 ? `${title} (${chunkNumber}/${totalChunks})` : title,
        description: totalChunks > 1 ? `${description} (Batch ${chunkNumber} of ${totalChunks})` : description,
      })
    }

    return
  }

  const transactionId = `${address}-${functionName}-${Date.now()}`

  try {
    // Initialize transaction state
    updateTransactionState(transactionId, {
      status: 'request_signature',
      method: functionName,
      args,
      contractAddress: address,
      title,
      description,
    })

    // Estimate gas
    const gasLimit = await estimateGasWithBuffer({
      address,
      abi,
      functionName,
      args,
      account,
      chainId,
    })

    // Submit transaction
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
        ...(gasLimit && { gas: gasLimit }),
      },
    ).catch(error => {
      updateTransactionState(transactionId, {
        status: 'signature_rejected',
        error: error.message,
      })
      throw error
    })

    // Update state with hash
    updateTransactionState(hash, {
      hash,
      status: 'submitted',
      method: functionName,
      args,
      contractAddress: address,
      title,
      description,
    })
    removeTransaction(transactionId)

    // Wait for confirmation
    const receipt = await waitForTransactionReceipt(wagmiConfig, {
      hash,
      onReplaced: replacement => {
        updateTransactionState(replacement.transaction.hash, {
          hash: replacement.transaction.hash,
          status: 'pending',
          method: functionName,
          args,
          contractAddress: address,
          title,
          description,
        })
      },
    })

    // Update final status
    updateTransactionState(hash, {
      status: receipt.status === 'success' ? 'confirmed' : 'failed',
      blockNumber: receipt.blockNumber,
    })

    return receipt
  } catch (error: any) {
    updateTransactionState(transactionId, {
      status: 'error',
      error: error.message,
    })
    throw error
  }
}

// Helper function to get transaction status text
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
