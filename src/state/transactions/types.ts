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

// Helper functions
export const isFinalStatus = (status: TransactionStatus) =>
  ['confirmed', 'failed', 'error', 'signature_rejected'].includes(status)

export const isPendingStatus = (status: TransactionStatus) =>
  ['request_signature', 'submitted', 'pending'].includes(status)
