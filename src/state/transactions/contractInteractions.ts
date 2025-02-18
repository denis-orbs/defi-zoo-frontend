import { Address } from 'viem'
import { getAccount, sendTransaction, writeContract } from 'wagmi/actions'

import { wagmiConfig } from '@/wallets/rainbowkit'

import { ClaimItem, estimateGasWithBuffer, findOptimalClaimChunks } from './utils'
import { initializeTransaction, watchTransaction } from './watcher'

const DEBUG = process.env.NEXT_PUBLIC_PRODUCTION === 'false'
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
  args: originalArgs,
  value,
  title,
  description,
  isChunk = false,
}: {
  address: Address
  abi: any
  functionName: string
  args: any[]
  value?: bigint
  title?: string
  description?: string
  isChunk?: boolean
}) => {
  debugLog('📤 Preparing contract call:', {
    address,
    functionName,
    title,
  })

  const { chainId, address: account } = getAccount(wagmiConfig)
  if (!chainId || !account) throw new Error('Missing chainId or account')

  // Handle special chunking for claim functions
  if (!isChunk && (functionName === 'claimBribes' || functionName === 'claimFees')) {
    const [addresses, tokens, veNftId] = originalArgs

    const items: ClaimItem[] = addresses.map((addr: Address, i: number) => ({
      address: addr,
      tokens: tokens[i],
    }))

    const chunks = await findOptimalClaimChunks({
      items,
      veNftId,
      chainId,
      functionName: functionName as 'claimBribes' | 'claimFees',
    })

    if (chunks.length > 1) {
      debugLog('🔄 Processing claim chunks:', {
        totalChunks: chunks.length,
        functionName,
      })

      const results = []
      // Process chunks sequentially
      for (let index = 0; index < chunks.length; index++) {
        const chunk = chunks[index]
        const chunkDescription = `Batch ${index + 1} of ${chunks.length} - Processing ${chunk.addresses.length} items\n${description || ''}`

        try {
          const result = await writeAndWatchContract({
            address,
            abi,
            functionName,
            args: [chunk.addresses, chunk.tokens, veNftId],
            value,
            title,
            description: chunkDescription,
            isChunk: true,
          })
          results.push(result)
        } catch (error: any) {
          debugLog('❌ Chunk failed:', {
            chunkIndex: index,
            error: error.message,
          })
          throw error
        }
      }

      debugLog('✅ All claim chunks processed:', {
        totalChunks: chunks.length,
        functionName,
      })

      return results
    }

    // If only one chunk, continue with normal processing
    originalArgs = [chunks[0].addresses, chunks[0].tokens, veNftId]
  }

  // Legacy array chunking logic - preserved for reference
  // Currently using specialized claim chunking for claimBribes and claimFees
  /*
  if (Array.isArray(originalArgs[0]) && originalArgs[0].length > 1 && !isChunk) {
    const [firstArray, secondArray, ...otherArgs] = originalArgs
    const totalItems = firstArray.length

    debugLog('🔍 Analyzing batch transaction:', {
      totalItems,
      functionName,
      chainId,
    })

    const makeArgs = (chunk: any[], startIndex: number) =>
      [
        chunk.map(item => firstArray[startIndex + chunk.indexOf(item)]),
        secondArray ? chunk.map(item => secondArray[startIndex + chunk.indexOf(item)]) : undefined,
        ...otherArgs,
      ].filter(Boolean)

    const chunks = await findOptimalChunks({
      items: firstArray,
      address,
      abi,
      functionName,
      makeArgs: items => makeArgs(items, 0),
      chainId,
      account,
    })

    const totalChunkItems = chunks.reduce((sum, chunk) => sum + chunk.length, 0)
    if (totalChunkItems !== totalItems) {
      debugLog('❌ Chunk validation failed:', {
        totalItems,
        totalChunkItems,
        difference: totalItems - totalChunkItems,
        chunks: chunks.map(c => c.length),
      })
      throw new Error(`Chunk validation failed: ${totalChunkItems} items in chunks vs ${totalItems} total items`)
    }

    if (chunks.length > 1) {
      let processedItems = 0

      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i]
        debugLog(`🔄 Processing chunk ${i + 1}/${chunks.length}:`, {
          chunkSize: chunk.length,
          startIndex: processedItems,
          remainingItems: totalItems - (processedItems + chunk.length),
          functionName,
        })

        const chunkArgs = makeArgs(chunk, processedItems)
        const chunkDescription = `Batch ${i + 1} of ${chunks.length} - Processing ${chunk.length} items\n${description || ''}`

        await writeAndWatchContract({
          address,
          abi,
          functionName,
          args: chunkArgs,
          value,
          title,
          description: chunkDescription,
          isChunk: true,
        })

        processedItems += chunk.length
      }

      if (processedItems !== totalItems) {
        throw new Error(`Processing mismatch: ${processedItems} processed vs ${totalItems} total`)
      }

      debugLog('✅ Batch processing complete:', {
        totalProcessed: processedItems,
        totalItems,
        numberOfChunks: chunks.length,
        functionName,
      })

      return
    }

    originalArgs = makeArgs(chunks[0], 0)
  }
  */

  const transactionId = `${address}-${functionName}-${Date.now()}`
  const { handleError } = initializeTransaction({
    id: transactionId,
    method: functionName,
    args: originalArgs,
    contractAddress: address,
    title,
    description,
  })

  try {
    const gasLimit = await estimateGasWithBuffer({
      address,
      abi,
      functionName,
      args: originalArgs,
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
        args: originalArgs,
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
      args: originalArgs,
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
