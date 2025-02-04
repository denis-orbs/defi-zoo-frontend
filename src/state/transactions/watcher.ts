import { Address, Hash } from 'viem'
import { waitForTransactionReceipt } from 'wagmi/actions'

import { queryClient, wagmiConfig } from '@/wallets/rainbowkit'

import { FINAL_STALE_TIME, PENDING_STALE_TIME, TRANSACTIONS_KEY } from './constants'
import { isFinalStatus, isPendingStatus, Transaction, TransactionStore } from './types'

const DEBUG = true
const debugLog = (...args: any[]) => {
  if (DEBUG) console.log(...args)
}

/**
 * Updates transaction state in the store
 * Maintains a consistent transaction object throughout its lifecycle
 *
 * Key Features:
 * 1. Atomic updates to transaction state
 * 2. Automatic timestamp updating
 * 3. Preserves existing transaction data
 * 4. Type-safe updates
 *
 * @param {string} transactionId Unique identifier for the transaction
 * @param {Partial<Transaction>} update Partial transaction data to update
 *
 * @example
 * ```ts
 * updateTransactionState('tx-123', {
 *   status: 'confirmed',
 *   blockNumber: 123456n
 * })
 * ```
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
 * Useful for cleaning up completed or stale transactions
 *
 * @param {string} transactionId Transaction ID to remove
 *
 * @example
 * ```ts
 * // Clean up an old transaction
 * removeTransaction('tx-123')
 * ```
 */
export function removeTransaction(transactionId: string) {
  queryClient.setQueryData<TransactionStore>(TRANSACTIONS_KEY, old => {
    const { [transactionId]: _, ...rest } = old?.transactions || {}
    return { transactions: rest }
  })
}

/**
 * Initializes a new transaction in the global transaction state.
 * Creates an entry for tracking the transaction's lifecycle from signature request through completion.
 *
 * Key Features:
 * 1. Creates unique transaction entries
 * 2. Handles signature request state
 * 3. Provides error handling utilities
 * 4. Maintains transaction metadata
 *
 * @param {Object} params Transaction initialization parameters
 * @param {string} params.id - Unique transaction identifier
 * @param {string} params.method - Contract method or transaction type
 * @param {any[]} [params.args] - Method arguments if applicable
 * @param {string} [params.title] - User-friendly transaction title
 * @param {string} [params.description] - Additional transaction details
 * @returns {Object} Error handler for signature phase
 *
 * @example
 * ```ts
 * const { handleError } = initializeTransaction({
 *   id: 'tx-123',
 *   method: 'mint',
 *   args: [tokenId],
 *   contractAddress: '0x...',
 *   title: 'Mint NFT',
 * })
 *
 * try {
 *   await requestSignature()
 * } catch (error) {
 *   handleError(error)
 * }
 * ```
 */
export const initializeTransaction = ({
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
 * Handles various transaction states and updates the global transaction store accordingly.
 *
 * Key Features:
 * 1. Real-time transaction status tracking
 * 2. Handles transaction replacements (speed-ups/cancellations)
 * 3. Comprehensive error handling
 * 4. Detailed logging for debugging
 * 5. Support for transaction metadata
 *
 * Transaction Lifecycle States:
 * - submitted: Initial blockchain submission
 * - pending: Waiting for confirmation
 * - confirmed: Successfully mined
 * - failed: Transaction reverted
 * - error: Network/other errors
 *
 * @param {Object} params Transaction watching parameters
 * @param {string} params.hash - Transaction hash to monitor
 * @param {string} params.method - Contract method or transaction type
 * @param {any[]} [params.args] - Method arguments if applicable
 * @param {string} [params.contractAddress] - Contract address if applicable
 * @param {string} [params.title] - User-friendly transaction title
 * @param {string} [params.description] - Additional transaction details
 * @returns {Promise<TransactionReceipt>} Transaction receipt once confirmed
 *
 * @example
 * ```ts
 * const receipt = await watchTransaction({
 *   hash: '0x...',
 *   method: 'mint',
 *   title: 'Mint NFT',
 * })
 *
 * console.log(`Transaction confirmed in block ${receipt.blockNumber}`)
 * ```
 *
 * @throws {Error} If transaction fails or network error occurs
 */
export const watchTransaction = async ({
  hash,
  method,
  args,
  contractAddress,
  title,
  description,
  id,
}: {
  hash: Hash
  method: string
  args?: any[]
  contractAddress?: Address
  title?: string
  description?: string
  id: string
}) => {
  debugLog('🔄 Watching transaction:', { hash, method, title })

  updateTransactionState(id, {
    hash,
    status: 'submitted',
    method,
    args,
    contractAddress,
    title,
    description,
  })

  try {
    const receipt = await waitForTransactionReceipt(wagmiConfig, {
      hash,
      onReplaced: replacement => {
        debugLog('🔁 Transaction replaced:', {
          oldHash: hash,
          newHash: replacement.transaction.hash,
          reason: replacement.reason,
        })

        updateTransactionState(id, {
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

    updateTransactionState(id, {
      status,
      blockNumber: receipt.blockNumber,
    })

    if (status === 'failed') {
      setTimeout(() => removeTransaction(id), 5000)
    }

    return receipt
  } catch (error: any) {
    debugLog('❌ Transaction watch failed:', {
      hash,
      error: error.message,
    })

    updateTransactionState(id, {
      status: 'error',
      error: error.message,
    })
    throw error
  }
}

/**
 * Sets up automatic cleanup of stale transactions.
 * Runs periodically to remove old transactions based on their status and age.
 *
 * Cleanup Rules:
 * 1. Pending transactions: Removed after PENDING_STALE_TIME
 * 2. Final transactions: Removed after FINAL_STALE_TIME
 * 3. Failed/Error transactions: Treated as final
 *
 * Key Features:
 * 1. Automatic memory management
 * 2. Different timeouts for different states
 * 3. Preserves recent transaction history
 * 4. Prevents store from growing too large
 *
 * @example
 * ```ts
 * // Start the cleanup process
 * setupTransactionCleanup()
 * ```
 */
export function setupTransactionCleanup() {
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
}
