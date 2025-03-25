import { Address, Hash } from 'viem'
import { waitForTransactionReceipt } from 'wagmi/actions'

import { getQueryClient } from '@/lib/queryClientInstance'
import { wagmiConfig } from '@/lib/wagmi'
import { debugLog } from '@/state/transactions/utils'

import { FINAL_STALE_TIME, PENDING_STALE_TIME, TRANSACTIONS_KEY } from './constants'
import { updateGroupWithTransaction } from './groups'
import { isFinalStatus, isPendingStatus, Transaction, TransactionStore } from './types'
/**
 * Updates transaction state in the store with group awareness
 */
export function updateTransactionState(transactionId: string, update: Partial<Transaction>) {
  getQueryClient().setQueryData<TransactionStore>(TRANSACTIONS_KEY, old => {
    // If there are active groups, only update the group, not the transactions
    if (old?.groups && Object.keys(old.groups).length > 0) {
      if (update.title) {
        updateGroupWithTransaction(transactionId, { ...update, timestamp: Date.now() } as Transaction)
      }
      return old
    }

    // No active groups, handle as a single transaction
    const updatedTransaction = {
      ...old?.transactions[transactionId],
      ...update,
      timestamp: Date.now(),
    }

    return {
      ...old,
      transactions: {
        ...old?.transactions,
        [transactionId]: updatedTransaction,
      },
      groups: old?.groups || {},
    }
  })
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
  getQueryClient().setQueryData<TransactionStore>(TRANSACTIONS_KEY, old => {
    const { [transactionId]: _, ...rest } = old?.transactions || {}
    return {
      transactions: rest,
      groups: old?.groups || {},
    }
  })
}

/**
 * Removes a specific transaction from the transaction watcher
 * @param transactionId - The ID of the transaction to remove
 *
 * @example
 * ```ts
 * removeTransactionFromWatcher('tx-123')
 * ```
 */
export const removeTransactionFromWatcher = (transactionId: string) => {
  getQueryClient().setQueryData<TransactionStore>(TRANSACTIONS_KEY, old => {
    const { [transactionId]: _, ...rest } = old?.transactions || {}
    return {
      transactions: rest,
      groups: old?.groups || {},
    }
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
  debugLog('🔄 Initializing transaction:', {
    id,
    method,
    title,
  })

  // Create initial transaction state
  const initialUpdate: Transaction = {
    status: 'request_signature',
    method,
    args,
    contractAddress,
    title,
    description,
    timestamp: Date.now(),
  }

  // Update both transaction state and group immediately
  updateTransactionState(id, initialUpdate)
  if (title) {
    debugLog('📝 Initializing group with transaction:', { title, status: 'request_signature' })
    updateGroupWithTransaction(id, initialUpdate)
  }

  return {
    handleError: (error: Error) => {
      debugLog('❌ Transaction initialization failed:', {
        id,
        error: error.message,
      })

      const errorStatus =
        error.message.includes('User denied') || error.message.includes('User rejected')
          ? 'signature_rejected'
          : 'error'

      const errorUpdate: Transaction = {
        status: errorStatus,
        error: error.message,
        method,
        args,
        contractAddress,
        title,
        description,
        timestamp: Date.now(),
      }

      // Update transaction state first
      updateTransactionState(id, errorUpdate)

      // Then update group if it exists
      if (title) {
        debugLog('📝 Updating group with error transaction:', { title, status: errorStatus })
        updateGroupWithTransaction(id, errorUpdate)
      }

      throw error
    },
    cleanup: () => removeTransaction(id),
  }
}

/**
 * Watches a transaction with group awareness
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
  debugLog('🔄 Starting transaction watch:', {
    hash,
    method,
    title,
  })

  // Initial pending state
  const pendingUpdate: Transaction = {
    hash,
    status: 'pending',
    method,
    args,
    contractAddress,
    title,
    description,
    timestamp: Date.now(),
  }

  updateTransactionState(id, pendingUpdate)
  if (title) {
    debugLog('📝 Updating group with pending transaction:', { title, status: 'pending' })
    updateGroupWithTransaction(id, pendingUpdate)
  }

  try {
    const receipt = await waitForTransactionReceipt(wagmiConfig, {
      hash,
      onReplaced: replacement => {
        debugLog('🔁 Transaction replaced:', {
          oldHash: hash,
          newHash: replacement.transaction.hash,
          reason: replacement.reason,
        })

        const replacementUpdate: Transaction = {
          hash: replacement.transaction.hash,
          status: 'pending',
          method,
          args,
          contractAddress,
          title,
          description,
          timestamp: Date.now(),
        }

        updateTransactionState(id, replacementUpdate)
        if (title) {
          debugLog('📝 Updating group with replacement transaction:', { title, status: 'pending' })
          updateGroupWithTransaction(id, replacementUpdate)
        }
      },
    })

    const status = receipt.status === 'success' ? 'confirmed' : 'failed'
    debugLog(`✅ Transaction ${status}:`, {
      hash,
      blockNumber: receipt.blockNumber,
      gasUsed: receipt.gasUsed.toString(),
    })

    const finalUpdate: Transaction = {
      hash,
      status,
      blockNumber: receipt.blockNumber,
      method,
      args,
      contractAddress,
      title,
      description,
      timestamp: Date.now(),
    }

    updateTransactionState(id, finalUpdate)
    if (title) {
      debugLog('📝 Updating group with final transaction:', { title, status })
      updateGroupWithTransaction(id, finalUpdate)
    }

    return receipt
  } catch (error: any) {
    debugLog('❌ Transaction watch failed:', {
      hash,
      error: error.message,
    })

    const errorUpdate: Transaction = {
      hash,
      status: 'failed',
      error: error.message,
      method,
      args,
      contractAddress,
      title,
      description,
      timestamp: Date.now(),
    }

    updateTransactionState(id, errorUpdate)
    if (title) {
      debugLog('📝 Updating group with error transaction:', { title, status: 'failed' })
      updateGroupWithTransaction(id, errorUpdate)
    }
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

    getQueryClient().setQueryData<TransactionStore>(TRANSACTIONS_KEY, old => {
      if (!old?.transactions) return { transactions: {}, groups: {} }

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

      return {
        transactions: updatedTransactions,
        groups: old.groups,
      }
    })
  }, 1000) // Check every second
}
