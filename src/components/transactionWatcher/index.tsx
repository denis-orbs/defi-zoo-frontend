'use client'

import { useEffect, useRef } from 'react'
import { toast } from 'react-toastify'

import { useTransactions } from '@/state/transactions/hooks'
import { getTransactionStatusText } from '@/state/transactions/index'
import { isPendingStatus, Transaction } from '@/state/transactions/types'

export function TransactionWatcher() {
  const { data } = useTransactions()
  const prevTransactions = useRef<Record<string, Transaction>>({})

  useEffect(() => {
    // Update toasts for current transactions
    Object.entries(data.transactions).forEach(([id, tx]) => {
      const statusText = getTransactionStatusText(tx.status)
      const title = tx.title || 'Transaction'
      const description = tx.description || statusText

      const isLoading = isPendingStatus(tx.status)
      const type =
        tx.status === 'error' || tx.status === 'failed' ? 'error' : tx.status === 'confirmed' ? 'success' : 'info'

      // Always update the toast if it exists, create only if it doesn't
      if (toast.isActive(id)) {
        toast.update(id, {
          render: (
            <div>
              <div className='font-medium'>{title}</div>
              <div className='text-sm'>{description}</div>
            </div>
          ),
          type,
          isLoading,
          autoClose: false,
        })
      } else {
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
            closeButton: true,
          },
        )
      }
    })

    // Clean up disappeared transactions
    Object.keys(prevTransactions.current).forEach(id => {
      if (!data.transactions[id]) {
        toast.dismiss(id)
      }
    })

    // Update ref for next comparison
    prevTransactions.current = data.transactions
  }, [data.transactions])

  return null
}
