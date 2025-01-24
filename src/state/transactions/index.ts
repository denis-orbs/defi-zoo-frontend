import { Address } from 'viem'
import { getAccount, waitForTransactionReceipt, writeContract } from 'wagmi/actions'

import { FINAL_STALE_TIME, PENDING_STALE_TIME, TRANSACTIONS_KEY } from '@/state/transactions/constants'
import {
  isFinalStatus,
  isPendingStatus,
  Transaction,
  TransactionStatus,
  TransactionStore,
} from '@/state/transactions/types'
import { queryClient, wagmiConfig } from '@/wallets/rainbowkit'

import { estimateGasWithBuffer, removeTransaction, setupTransactionCleanup, updateTransactionState } from './utils'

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
  const { chainId, address: account } = getAccount(wagmiConfig)

  if (!chainId || !account) {
    throw new Error('Missing chainId or account')
  }

  try {
    // Initialize transaction state
    updateTransactionState(transactionId, {
      status: 'request_signature',
      method: functionName,
      args,
      contractAddress: address,
      title,
      description,
    })

    // Estimate gas
    const gasLimit = await estimateGasWithBuffer({
      address,
      abi,
      functionName,
      args,
      account,
      chainId,
    })

    // Submit transaction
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
        ...(gasLimit && { gas: gasLimit }),
      },
    ).catch(error => {
      updateTransactionState(transactionId, {
        status: 'signature_rejected',
        error: error.message,
      })
      throw error
    })

    // Update state with hash
    updateTransactionState(hash, {
      hash,
      status: 'submitted',
      method: functionName,
      args,
      contractAddress: address,
      title,
      description,
    })
    removeTransaction(transactionId)

    // Wait for confirmation
    const receipt = await waitForTransactionReceipt(wagmiConfig, {
      hash,
      onReplaced: replacement => {
        updateTransactionState(replacement.transaction.hash, {
          hash: replacement.transaction.hash,
          status: 'pending',
          method: functionName,
          args,
          contractAddress: address,
          title,
          description,
        })
      },
    })

    // Update final status
    updateTransactionState(hash, {
      status: receipt.status === 'success' ? 'confirmed' : 'failed',
      blockNumber: receipt.blockNumber,
    })

    return receipt
  } catch (error: any) {
    updateTransactionState(transactionId, {
      status: 'error',
      error: error.message,
    })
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

// Initialize cleanup on module load
setupTransactionCleanup()

export * from './types'
