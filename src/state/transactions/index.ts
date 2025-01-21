import { Address, Hash } from 'viem'
import { waitForTransactionReceipt, writeContract } from 'wagmi/actions'

import { queryClient, wagmiConfig } from '@/wallets/rainbowkit'

// Expanded transaction status types
type TransactionStatus =
  | 'request_signature' // Waiting for user to sign
  | 'signature_rejected' // User rejected the signature
  | 'submitted' // Transaction submitted to network
  | 'pending' // Transaction pending confirmations
  | 'confirmed' // Transaction confirmed
  | 'failed' // Transaction failed
  | 'error' // Other errors

// Export the Transaction type so it can be used elsewhere
export interface Transaction {
  hash?: Hash
  status: TransactionStatus
  timestamp: number
  method: string
  args?: any[]
  contractAddress?: Address
  error?: string
  blockNumber?: number
  confirmations?: number
  title?: string
  description?: string
}

export interface TransactionStore {
  transactions: Record<string, Transaction>
}

const PENDING_STALE_TIME = 15_000 // 15 seconds
const FINAL_STALE_TIME = 10_000 // Increased to 10 seconds for better visibility

const isFinalStatus = (status: TransactionStatus) =>
  ['confirmed', 'failed', 'error', 'signature_rejected'].includes(status)

const isPendingStatus = (status: TransactionStatus) => ['request_signature', 'submitted', 'pending'].includes(status)

// Query key for transactions
export const TRANSACTIONS_KEY = ['transactions'] as const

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

// Helper to write and watch contract interactions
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
  const transactionId = `${address}-${functionName}-${Date.now()}`
  console.log('TRANSACTION ID', transactionId)

  try {
    // Now use queryClient directly instead of from a hook
    queryClient.setQueryData<TransactionStore>(TRANSACTIONS_KEY, old => ({
      transactions: {
        ...old?.transactions,
        [transactionId]: {
          status: 'request_signature',
          timestamp: Date.now(),
          method: functionName,
          args,
          contractAddress: address,
          title,
          description,
        },
      },
    }))

    // Request signature and submit transaction
    // @ts-ignore - Ignore type checking for the contract calls
    const hash = await writeContract(wagmiConfig, {
      address,
      abi,
      functionName,
      args,
    }).catch(error => {
      // Handle signature rejection
      queryClient.setQueryData<TransactionStore>(TRANSACTIONS_KEY, old => ({
        transactions: {
          ...old?.transactions,
          [transactionId]: {
            ...old?.transactions[transactionId]!,
            status: 'signature_rejected',
            error: error.message,
          },
        },
      }))
      throw error
    })

    // Update status to submitted with hash
    queryClient.setQueryData<TransactionStore>(TRANSACTIONS_KEY, old => ({
      transactions: {
        ...old?.transactions,
        [hash]: {
          ...old?.transactions[transactionId]!,
          hash,
          status: 'submitted',
        },
      },
    }))

    // Delete the temporary transaction ID entry
    queryClient.setQueryData<TransactionStore>(TRANSACTIONS_KEY, old => {
      const { [transactionId]: _, ...rest } = old?.transactions || {}
      return { transactions: rest }
    })

    // Wait for transaction and update status
    const receipt = await waitForTransactionReceipt(wagmiConfig, {
      hash,
      onReplaced: replacement => {
        // Handle speed up or cancellation
        queryClient.setQueryData<TransactionStore>(TRANSACTIONS_KEY, old => ({
          transactions: {
            ...old?.transactions,
            [replacement.transaction.hash]: {
              ...old?.transactions[hash]!,
              hash: replacement.transaction.hash,
              status: 'pending',
            },
          },
        }))
      },
    })

    // Update final status
    queryClient.setQueryData<TransactionStore>(TRANSACTIONS_KEY, old => ({
      transactions: {
        ...old?.transactions,
        [hash]: {
          ...old?.transactions[hash]!,
          status: receipt.status === 'success' ? 'confirmed' : 'failed',
          blockNumber: receipt.blockNumber,
        },
      },
    }))

    return receipt
  } catch (error: any) {
    // Handle any other errors
    queryClient.setQueryData<TransactionStore>(TRANSACTIONS_KEY, old => ({
      transactions: {
        ...old?.transactions,
        [transactionId]: {
          ...old?.transactions[transactionId]!,
          status: 'error',
          error: error.message,
        },
      },
    }))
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
