import { Address, encodeFunctionData } from 'viem'
import { linea } from 'viem/chains'
import { estimateGas } from 'wagmi/actions'

import { GAS_BUFFER_PERCENT } from '@/state/transactions/constants'
import { wagmiConfig } from '@/wallets/rainbowkit'

import { TransactionStatus } from './types'

const DEBUG = process.env.NEXT_PUBLIC_PRODUCTION === 'false'
export const debugLog = (...args: any[]) => {
  if (DEBUG) console.log(...args)
}

/**
 * Estimates gas for a contract call or raw transaction with a safety buffer
 * @param params Contract call or raw transaction parameters
 * @returns Estimated gas limit with buffer, or undefined if estimation fails
 */
export async function estimateGasWithBuffer({
  address,
  abi,
  functionName,
  args,
  account,
  chainId,
  data,
  value,
}: {
  address: Address
  abi?: any
  functionName?: string
  args?: any[]
  account: Address
  chainId: number
  data?: string
  value?: bigint
}): Promise<bigint | undefined> {
  try {
    // If data is provided directly, use it (raw transaction)
    // Otherwise encode function data from ABI (contract call)
    const callData =
      data ||
      (abi && functionName && args
        ? encodeFunctionData({
            abi,
            functionName,
            args,
          })
        : '0x')

    const estimatedGas = await estimateGas(wagmiConfig, {
      to: address,
      data: callData,
      account,
      chainId,
      value,
    })

    // Add buffer to gas estimate
    return (estimatedGas * GAS_BUFFER_PERCENT) / BigInt(100)
  } catch (error) {
    console.warn('Gas estimation failed, proceeding without it:', error)
    return undefined
  }
}

/**
 * Chain-specific gas limits for transaction chunking.
 * When a transaction's estimated gas exceeds this limit, it will be split into smaller chunks.
 *
 * Current limit is set to 12M gas which helps handle:
 * 1. Complex operations that process historical data
 * 2. Batch operations with many items
 * 3. Operations that require extensive storage reads/writes
 */
const GAS_LIMIT_FOR_SPLIT = 12_000_000n

/**
 * Linea-specific ROM handling is only needed for large transactions.
 * Based on observations, when gas usage is high, ROM limits become
 * a concern on Linea and we need more aggressive chunking.
 */
const LINEA_GAS_THRESHOLD = 3_500_000n // Aligned with chain gas threshold
const LINEA_MAX_BATCH_SIZE = 3
/**
 * Checks if a contract call needs to be split based on gas estimation.
 */
export async function checkContractCallLimits({
  address,
  abi,
  functionName,
  args,
  account,
  chainId,
}: {
  address: Address
  abi: any
  functionName: string
  args: any[]
  account: Address
  chainId: number
}): Promise<{
  estimatedGas?: bigint
  needsSplit: boolean
  reason?: 'gas' | 'rom' | 'error'
}> {
  try {
    const estimatedGas = await estimateGasWithBuffer({
      address,
      abi,
      functionName,
      args,
      account,
      chainId,
    })

    if (!estimatedGas) {
      console.warn('Gas estimation failed, assuming split needed')
      return { needsSplit: true, reason: 'error' }
    }

    // For Linea, if gas is high and we have an array argument,
    // enforce more aggressive chunking
    if (
      chainId === linea.id &&
      estimatedGas > LINEA_GAS_THRESHOLD &&
      // TODO: Updae this to some sort of heuristic for how many items we can process
      args.some(Array.isArray) &&
      args.reduce((sum, arg) => sum + (Array.isArray(arg) ? arg.length : 0), 0) > LINEA_MAX_BATCH_SIZE
    ) {
      return {
        estimatedGas,
        needsSplit: true,
        reason: 'rom',
      }
    }

    const needsSplit = estimatedGas > GAS_LIMIT_FOR_SPLIT

    return {
      estimatedGas,
      needsSplit,
      reason: needsSplit ? 'gas' : undefined,
    }
  } catch (error) {
    // Still check for ROM errors in case our gas threshold didn't catch it
    if (chainId === linea.id && error instanceof Error && error.message.includes('ROM')) {
      console.warn('ROM limit exceeded, forcing split')
      return { needsSplit: true, reason: 'rom' }
    }

    console.warn('Gas estimation failed:', error)
    return {
      needsSplit: true,
      reason: 'error',
    }
  }
}

/**
 * Maximum number of chunks allowed before considering the transaction too complex.
 * If recursive chunking creates more chunks than this, we assume there's an issue
 * with the transaction or gas estimation.
 */
const MAX_CHUNKS_BEFORE_FAILSAFE = 10

/**
 * Returns the gas threshold for transaction chunking based on the chain ID.
 * Different chains have different gas limits and computational constraints:
 * - Linea: Uses 3.5M due to ROM constraints
 * - Other chains: Uses standard 12M gas limit
 *
 * @param chainId - The ID of the blockchain network
 * @returns The gas threshold (in wei) for that chain
 */
const getChainGasThreshold = (chainId: number): bigint => {
  if (chainId === linea.id) {
    return LINEA_GAS_THRESHOLD // Now using the same value
  }
  return GAS_LIMIT_FOR_SPLIT // 12M for other chains
}

/**
 * Recursively splits a batch of items into optimal chunks based on gas estimation.
 * This function handles complex transactions by:
 * 1. Estimating gas for the current batch
 * 2. If gas > threshold: splits batch in half and recurses
 * 3. If gas <= threshold: keeps batch as is
 *
 * Special considerations:
 * - Chain-specific thresholds (more aggressive for Linea)
 * - Safety limit on maximum chunks to prevent over-splitting
 * - Parallel processing of split chunks
 *
 * @param params - Parameters for chunk calculation
 * @param params.items - Array of items to process
 * @param params.address - Contract address
 * @param params.abi - Contract ABI
 * @param params.functionName - Contract function to call
 * @param params.makeArgs - Function to convert items into contract arguments
 * @param params.chainId - Blockchain network ID
 * @param params.account - User's account address
 *
 * @returns Promise resolving to array of optimally sized chunks
 * @throws May return original batch if gas estimation fails
 *
 * @example
 * ```typescript
 * const chunks = await findOptimalChunks({
 *   items: tokens,
 *   address: contractAddress,
 *   abi: contractABI,
 *   functionName: 'batchProcess',
 *   makeArgs: (items) => [items.map(i => i.id)],
 *   chainId: 1,
 *   account: userAddress
 * })
 * ```
 */
export async function findOptimalChunks<T>({
  items,
  address,
  abi,
  functionName,
  makeArgs,
  chainId,
  account,
}: {
  items: T[]
  address: Address
  abi: any
  functionName: string
  makeArgs: (chunkItems: T[]) => any[]
  chainId: number
  account: Address
}): Promise<T[][]> {
  // Base case: single item should always be processed
  if (items.length <= 1) {
    debugLog('📍 Base case - single item:', {
      itemCount: items.length,
      functionName,
    })
    return [items]
  }

  const threshold = getChainGasThreshold(chainId)
  debugLog('🎯 Gas threshold for chain:', {
    chainId,
    threshold: threshold.toString(),
    isLinea: chainId === linea.id,
  })

  try {
    // Estimate gas for current batch
    const args = makeArgs(items)
    const gasEstimate = await estimateGasWithBuffer({
      address,
      abi,
      functionName,
      args,
      account,
      chainId,
    })

    debugLog('⛽ Gas estimation result:', {
      batchSize: items.length,
      gasEstimate: gasEstimate?.toString() || 'failed',
      threshold: threshold.toString(),
      needsSplit: gasEstimate ? gasEstimate > threshold : true,
      functionName,
    })

    // If we can't estimate gas for the initial batch, that's a problem
    if (!gasEstimate) {
      console.error('Unable to estimate gas for transaction, likely to fail')
      return [items]
    }

    // If under threshold, this batch is good as-is
    if (gasEstimate <= threshold) {
      debugLog('✅ Batch under threshold:', {
        batchSize: items.length,
        gasEstimate: gasEstimate.toString(),
        functionName,
      })
      return [items]
    }

    debugLog('✂️ Splitting batch:', {
      originalSize: items.length,
      gasEstimate: gasEstimate.toString(),
      threshold: threshold.toString(),
      functionName,
    })

    // Split batch in half and recurse
    const mid = Math.floor(items.length / 2)
    const leftHalf = items.slice(0, mid)
    const rightHalf = items.slice(mid)

    const [leftChunks, rightChunks] = await Promise.all([
      findOptimalChunks({ items: leftHalf, address, abi, functionName, makeArgs, chainId, account }),
      findOptimalChunks({ items: rightHalf, address, abi, functionName, makeArgs, chainId, account }),
    ])

    const allChunks = [...leftChunks, ...rightChunks]

    // If we have too many chunks, something's wrong with our estimation
    if (allChunks.length > MAX_CHUNKS_BEFORE_FAILSAFE) {
      debugLog('⚠️ Too many chunks created:', {
        chunkCount: allChunks.length,
        maxAllowed: MAX_CHUNKS_BEFORE_FAILSAFE,
        functionName,
      })
      return [items]
    }

    debugLog('🎉 Final chunks created:', {
      totalChunks: allChunks.length,
      chunkSizes: allChunks.map(chunk => chunk.length),
      functionName,
    })

    return allChunks
  } catch (error) {
    debugLog('❌ Error during chunk calculation:', {
      error,
      itemCount: items.length,
      functionName,
    })
    return [items]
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

// Helper for fuzzy title matching
export const titleSimilarity = (title1: string, title2: string): number => {
  const t1 = title1.toLowerCase()
  const t2 = title2.toLowerCase()
  const longer = t1.length > t2.length ? t1 : t2
  const shorter = t1.length > t2.length ? t2 : t1

  // Count matching characters
  let matches = 0
  for (let i = 0; i < shorter.length; i++) {
    if (longer.includes(shorter[i])) matches++
  }

  return matches / longer.length
}

export const TITLE_MATCH_THRESHOLD = 0.9
