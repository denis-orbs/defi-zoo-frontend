import { Address } from 'viem'
import { getAccount, sendTransaction, writeContract } from 'wagmi/actions'

import { wagmiConfig } from '@/wallets/rainbowkit'

import { checkContractCallLimits, estimateGasWithBuffer, findOptimalChunkSize } from './utils'
import { initializeTransaction, watchTransaction } from './watcher'

const DEBUG = true
const debugLog = (...args: any[]) => {
  if (DEBUG) console.log(...args)
}

/**
 * Sends and monitors a raw transaction (non-contract interaction).
 * Handles gas estimation, transaction submission, and status tracking.
 *
 * @param {Object} params Transaction parameters
 * @param {Address} params.to - Recipient address
 * @param {string} params.data - Transaction data
 * @param {bigint} [params.value] - Amount of native token to send
 * @param {Address} params.account - Sender address
 * @param {string} [params.title] - User-friendly transaction title
 * @param {string} [params.description] - Additional transaction details
 * @returns Transaction receipt once confirmed
 *
 * @example
 * ```ts
 * const receipt = await sendAndWatchTransaction({
 *   to: '0x...',
 *   data: '0x...',
 *   account: userAddress,
 *   title: 'Send ETH',
 * })
 * ```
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
  if (!chainId) throw new Error('Missing chainId')

  const transactionId = `${to}-send-${Date.now()}`
  const { handleError } = initializeTransaction({
    id: transactionId,
    method: 'sendTransaction',
    title,
    description,
  })

  try {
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

    return await watchTransaction({
      hash,
      method: 'sendTransaction',
      contractAddress: to,
      title,
      description,
      id: transactionId,
    })
  } catch (error: any) {
    debugLog('❌ Transaction failed:', {
      to,
      title,
      error: error.message,
    })
    throw error
  }
}

/**
 * Executes and monitors a contract interaction.
 * Handles gas estimation, chunking for large operations, and transaction tracking.
 *
 * Key Features:
 * 1. Automatic gas estimation with safety buffer
 * 2. Smart chunking for large array operations
 * 3. Progress tracking for multi-part transactions
 * 4. Comprehensive error handling
 *
 * @param {Object} params Contract interaction parameters
 * @param {Address} params.address - Contract address
 * @param {any} params.abi - Contract ABI
 * @param {string} params.functionName - Function to call
 * @param {any[]} params.args - Function arguments
 * @param {bigint} [params.value] - ETH value to send
 * @param {string} [params.title] - User-friendly title
 * @param {string} [params.description] - Additional details
 * @returns Transaction receipt once confirmed
 *
 * @example
 * ```ts
 * const receipt = await writeAndWatchContract({
 *   address: contractAddress,
 *   abi: contractABI,
 *   functionName: 'mint',
 *   args: [tokenId],
 *   title: 'Mint NFT',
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
  if (!chainId || !account) throw new Error('Missing chainId or account')

  const { needsSplit, reason, estimatedGas } = await checkContractCallLimits({
    address,
    abi,
    functionName,
    args,
    chainId,
    account,
  })

  debugLog('📤 Preparing contract call:', {
    needsSplit,
    reason,
    estimatedGas,
  })

  // Handle chunking logic for large arrays directly in this function
  if (needsSplit && Array.isArray(args[0])) {
    const [firstArray, secondArray, ...otherArgs] = args

    const makeArgs = (chunk: any[]) => {
      const indices = chunk.map((_, i) => i)
      return [indices.map(i => firstArray[i]), indices.map(i => secondArray[i]), ...otherArgs]
    }

    const chunkSize = await findOptimalChunkSize({
      items: firstArray,
      address,
      abi,
      functionName,
      makeArgs,
      chainId,
      account,
    })

    const totalChunks = Math.ceil(firstArray.length / chunkSize)

    for (let i = 0; i < firstArray.length; i += chunkSize) {
      const chunk = firstArray.slice(i, i + chunkSize)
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
  const { handleError } = initializeTransaction({
    id: transactionId,
    method: functionName,
    args,
    contractAddress: address,
    title,
    description,
  })

  try {
    const gasLimit = await estimateGasWithBuffer({
      address,
      abi,
      functionName,
      args,
      account,
      chainId,
      value,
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

    return await watchTransaction({
      hash,
      method: functionName,
      args,
      contractAddress: address,
      title,
      description,
      id: transactionId,
    })
  } catch (error: any) {
    debugLog('❌ Contract call failed:', {
      address,
      functionName,
      title,
      error: error.message,
    })
    throw error
  }
}
