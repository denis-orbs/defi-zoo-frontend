import { Address, encodeFunctionData } from 'viem'
import { linea } from 'viem/chains'
import { estimateGas } from 'wagmi/actions'

import {
  FINAL_STALE_TIME,
  GAS_BUFFER_PERCENT,
  PENDING_STALE_TIME,
  TRANSACTIONS_KEY,
} from '@/state/transactions/constants'
import { queryClient, wagmiConfig } from '@/wallets/rainbowkit'

import { isFinalStatus, isPendingStatus, Transaction, TransactionStore } from './types'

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
 * Updates transaction state in the store
 * @param transactionId Unique identifier for the transaction
 * @param update Partial transaction data to update
 */
export function updateTransactionState(transactionId: string, update: Partial<Transaction>) {
  queryClient.setQueryData<TransactionStore>(TRANSACTIONS_KEY, old => ({
    transactions: {
      ...old?.transactions,
      [transactionId]: {
        ...old?.transactions[transactionId],
        ...update,
        timestamp: Date.now(),
      },
    },
  }))
}

/**
 * Removes a transaction from the store
 * @param transactionId Transaction ID to remove
 */
export function removeTransaction(transactionId: string) {
  queryClient.setQueryData<TransactionStore>(TRANSACTIONS_KEY, old => {
    const { [transactionId]: _, ...rest } = old?.transactions || {}
    return { transactions: rest }
  })
}

/**
 * Sets up automatic cleanup of stale transactions
 * - Removes pending transactions after PENDING_STALE_TIME
 * - Removes final transactions after FINAL_STALE_TIME
 */
export function setupTransactionCleanup() {
  setInterval(() => {
    const now = Date.now()

    queryClient.setQueryData<TransactionStore>(TRANSACTIONS_KEY, old => {
      if (!old?.transactions) return { transactions: {} }

      const updatedTransactions = Object.entries(old.transactions).reduce(
        (acc, [id, tx]) => {
          const age = now - tx.timestamp

          // Keep transactions that haven't exceeded their stale time
          if (isFinalStatus(tx.status) && age <= FINAL_STALE_TIME) {
            acc[id] = tx
          } else if (isPendingStatus(tx.status) && age <= PENDING_STALE_TIME) {
            acc[id] = tx
          }

          return acc
        },
        {} as Record<string, Transaction>,
      )

      return { transactions: updatedTransactions }
    })
  }, 1000) // Check every second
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
const LINEA_GAS_THRESHOLD = 4_000_000n // If gas is above this, apply ROM handling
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
 * Uses binary search to find the largest possible chunk size that stays under
 * the gas limit threshold. This is crucial for optimizing transaction batching
 * by finding the maximum number of items that can be processed in a single transaction.
 *
 * Key Features:
 * 1. Binary search for efficient size finding
 * 2. Handles multiple related arrays (like bribes and tokens)
 * 3. Maintains relationships between related data
 * 4. Provides detailed logging for debugging
 *
 * @example
 * ```ts
 * // Example for claiming multiple rewards where bribes and tokens must stay matched
 * const chunkSize = await findOptimalChunkSize({
 *   items: bribes,
 *   address: contractAddress,
 *   abi: contractABI,
 *   functionName: 'claimRewards',
 *   makeArgs: (chunk) => {
 *     // Keep bribes and tokens arrays in sync
 *     const indices = chunk.map((_, i) => i)
 *     return [
 *       indices.map(i => bribes[i]),
 *       indices.map(i => tokens[i]),
 *       accountId
 *     ]
 *   },
 *   chainId: 1,
 *   account: userAddress
 * })
 * ```
 *
 * Common Use Cases:
 * 1. Claiming rewards from multiple sources
 * 2. Batch processing of token approvals
 * 3. Multi-token operations (swaps, liquidity provisions)
 *
 * @param items - Array of items to be chunked
 * @param makeArgs - Function to convert a chunk into contract arguments
 * @param minSize - Minimum chunk size to try (default: 1)
 * @param maxSize - Maximum chunk size to try (default: items.length)
 * @returns The optimal chunk size that keeps gas under limits
 */
export async function findOptimalChunkSize<T>({
  items,
  address,
  abi,
  functionName,
  makeArgs,
  chainId,
  account,
  minSize = 1,
  maxSize = items.length,
}: {
  items: T[]
  address: Address
  abi: any
  functionName: string
  makeArgs: (chunkItems: T[]) => any[]
  chainId: number
  account: Address
  minSize?: number
  maxSize?: number
}): Promise<number> {
  // For Linea, start with a larger initial chunk size
  if (chainId === linea.id) {
    maxSize = Math.min(maxSize, 8)
    console.log('📝 Using adjusted chunks for Linea ROM limits')
  }

  let low = minSize
  let high = maxSize

  while (low <= high) {
    const mid = Math.floor((low + high) / 2)
    const testChunk = items.slice(0, mid)

    try {
      const testArgs = makeArgs(testChunk)
      const { needsSplit } = await checkContractCallLimits({
        address,
        abi,
        functionName,
        args: testArgs,
        account,
        chainId,
      })

      if (needsSplit) {
        high = mid - 1
        console.log(`  ↓ Reducing chunk size: ${mid} was too large`)
      } else {
        low = mid + 1
        console.log(`  ↑ Increasing chunk size: ${mid} was acceptable`)
      }
    } catch (error) {
      console.log(`  ↓ Error with chunk size ${mid}:`, error)
      high = mid - 1
    }
  }

  // Ensure we return at least 1 to avoid infinite loops
  const finalSize = Math.max(1, high)
  console.log(`✨ Found optimal chunk size: ${finalSize}`)
  return finalSize
}
