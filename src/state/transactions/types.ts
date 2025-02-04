import { Address, Hash } from 'viem'

// Expanded transaction status types
export type TransactionStatus =
  | 'request_signature' // Waiting for user to sign
  | 'signature_rejected' // User rejected the signature
  | 'submitted' // Transaction submitted to network
  | 'pending' // Transaction pending confirmations
  | 'confirmed' // Transaction confirmed
  | 'failed' // Transaction failed
  | 'error' // Other errors

// Individual transaction structure (unchanged)
export interface Transaction {
  id?: string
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

// New group-related types
export interface TransactionStep {
  title: string
  description?: string
  transactionIds: string[] // IDs of transactions that belong to this step
  status: TransactionStatus // Derived from child transactions
}

export interface TransactionGroup {
  id: string
  title: string
  description?: string
  timestamp: number
  status: TransactionStatus
  steps: {
    title: string
    description?: string
    status: TransactionStatus
    transactions: Transaction[] // Changed from transactionIds
  }[]
}

// Updated store type to include groups
export interface TransactionStore {
  transactions: Record<string, Transaction>
  groups: Record<string, TransactionGroup>
}

// Helper functions
export const isFinalStatus = (status: TransactionStatus) =>
  ['confirmed', 'failed', 'error', 'signature_rejected'].includes(status)

export const isPendingStatus = (status: TransactionStatus) =>
  ['request_signature', 'submitted', 'pending'].includes(status)

// New helper to determine group status based on steps
export const getGroupStatus = (steps: TransactionStep[]): TransactionStatus => {
  if (steps.some(step => step.status === 'error' || step.status === 'failed')) {
    return 'failed'
  }
  if (steps.some(step => step.status === 'signature_rejected')) {
    return 'signature_rejected'
  }
  if (steps.every(step => step.status === 'confirmed')) {
    return 'confirmed'
  }
  if (steps.some(step => isPendingStatus(step.status))) {
    return 'pending'
  }
  return 'submitted'
}
