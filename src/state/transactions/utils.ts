import { Address, encodeFunctionData } from 'viem'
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
 * Estimates gas for a contract call with a safety buffer
 * @param params Contract call parameters
 * @returns Estimated gas limit with buffer, or undefined if estimation fails
 */
export async function estimateGasWithBuffer({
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
}): Promise<bigint | undefined> {
  try {
    const data = encodeFunctionData({
      abi,
      functionName,
      args,
    })

    const estimatedGas = await estimateGas(wagmiConfig, {
      to: address,
      data,
      account,
      chainId,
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
