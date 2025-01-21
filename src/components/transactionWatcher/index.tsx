'use client'

import { useEffect, useRef } from 'react'
import { toast } from 'react-toastify'

import { useTransactions } from '@/state/transactions/hooks'
import { getTransactionStatusText, Transaction } from '@/state/transactions/index'

export function TransactionWatcher() {
  const { data } = useTransactions()
  const prevTransactions = useRef<Record<string, Transaction>>({})

  useEffect(() => {
    // Update toasts for current transactions
    Object.entries(data.transactions).forEach(([id, tx]) => {
      const statusText = getTransactionStatusText(tx.status)
      const title = tx.title || 'Transaction'
      const description = tx.description || statusText

      const isLoading = ['request_signature', 'submitted', 'pending'].includes(tx.status)
      const type =
        tx.status === 'error' || tx.status === 'failed' ? 'error' : tx.status === 'confirmed' ? 'success' : 'info'

      // Only create/update toast if transaction exists or status changed
      const prevTx = prevTransactions.current[id]
      if (!prevTx || prevTx.status !== tx.status) {
        toast(
          <div>
            <div className='font-medium'>{title}</div>
            <div className='text-sm'>{description}</div>
          </div>,
          {
            toastId: id,
            type,
            autoClose: false,
            isLoading,
            updateId: id,
            closeButton: true,
          },
        )
      }
    })

    // Clean up disappeared transactions
    Object.keys(prevTransactions.current).forEach(id => {
      if (!data.transactions[id]) {
        // Only dismiss if it's not a final status
        const prevTx = prevTransactions.current[id]
        if (!prevTx || !['confirmed', 'failed', 'error'].includes(prevTx.status)) {
          toast.dismiss(id)
        }
      }
    })

    // Update ref for next comparison
    prevTransactions.current = data.transactions
  }, [data.transactions])

  return null
}
