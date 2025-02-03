'use client'

import { useEffect, useRef } from 'react'
import { toast } from 'react-toastify'

import Spinner from '@/components/spinner'
import { useProject } from '@/context/ProjectProvider'
import { useTransactions } from '@/state/transactions/hooks'
import { getTransactionStatusText } from '@/state/transactions/index'
import { isPendingStatus, Transaction, TransactionStatus } from '@/state/transactions/types'
import { AlertTriangleIcon, CheckGradientIcon, InfoCircleGradient, XIcon } from '@/svgs'

import { EmphasisButton } from '../buttons/Button'
import { TextIconButton } from '../buttons/IconButton'
import Highlight from '../highlight'
import { Paragraph, TextHeading } from '../typography'

// Move ToastContent component outside of TransactionWatcher
interface ToastContentProps {
  closeToast?: () => void
  title: string
  description: string
  status: TransactionStatus
  hash?: string
  scanUrl?: string
}

function ToastContent({ closeToast, title, description, status, hash, scanUrl }: ToastContentProps) {
  const getIconContent = () => {
    const isLoading = isPendingStatus(status)
    if (isLoading) {
      return (
        <Highlight className='flex items-center justify-center bg-primary-500/10'>
          <Spinner className='h-4 w-4' />
        </Highlight>
      )
    }
    if (status === 'error' || status === 'failed') {
      return (
        <Highlight className='flex items-center justify-center bg-error-500'>
          <InfoCircleGradient className='h-4 w-4' />
        </Highlight>
      )
    }
    if (status === 'confirmed') {
      return (
        <Highlight className='flex items-center justify-center bg-success-700'>
          <CheckGradientIcon className='h-4 w-4' />
        </Highlight>
      )
    }
    return (
      <Highlight className='flex items-center justify-center bg-warn-700'>
        <AlertTriangleIcon className='h-4 w-4' />
      </Highlight>
    )
  }

  return (
    <div className='flex items-start justify-between gap-4'>
      <div className='flex items-start gap-4'>
        {getIconContent()}
        <div className='flex flex-col gap-1'>
          <TextHeading>{title}</TextHeading>
          <Paragraph className='text-sm'>{description}</Paragraph>
          {status === 'confirmed' && hash && scanUrl && (
            <EmphasisButton
              className='mt-2 p-2 text-xs'
              onClick={() => {
                window.open(`${scanUrl}/tx/${hash}`, '_blank')
              }}
            >
              See Transaction
            </EmphasisButton>
          )}
        </div>
      </div>
      <TextIconButton className='h-6 w-6 lg:h-6 lg:w-6' classNames='lg:h-4 lg:w-4' Icon={XIcon} onClick={closeToast} />
    </div>
  )
}

export function TransactionWatcher() {
  const { data } = useTransactions()
  const { currentProject } = useProject()
  const scanUrl = currentProject?.chain?.blockExplorers?.default?.url

  const prevTransactions = useRef<Record<string, Transaction>>({})

  console.log('Transactions', data)
  console.log('prevTransactions', prevTransactions)

  useEffect(() => {
    // Update toasts for current transactions
    Object.entries(data.transactions).forEach(([id, tx]) => {
      const statusText = getTransactionStatusText(tx.status)
      const title = tx.title || 'Transaction'
      const description = tx.description || statusText

      const type =
        tx.status === 'error' || tx.status === 'failed' ? 'error' : tx.status === 'confirmed' ? 'success' : 'info'

      // Update toast rendering to use the moved component
      if (toast.isActive(id)) {
        toast.update(id, {
          render: () => (
            <ToastContent title={title} description={description} status={tx.status} hash={tx.hash} scanUrl={scanUrl} />
          ),
          type,
          isLoading: false,
          autoClose: false,
          icon: false,
        })
      } else {
        toast(
          <ToastContent title={title} description={description} status={tx.status} hash={tx.hash} scanUrl={scanUrl} />,
          {
            toastId: id,
            type,
            isLoading: false,
            autoClose: false,
            closeButton: false,
            icon: false,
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
  }, [data.transactions, scanUrl])

  return null
}
