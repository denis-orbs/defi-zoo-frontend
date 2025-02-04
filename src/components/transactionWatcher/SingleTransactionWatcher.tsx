'use client'

import { useEffect, useRef } from 'react'
import { toast } from 'react-toastify'

import Spinner from '@/components/spinner'
import { useProject } from '@/context/ProjectProvider'
import { useTransactions } from '@/state/transactions/hooks'
import { getTransactionStatusText } from '@/state/transactions/index'
import { isPendingStatus, Transaction, TransactionStatus } from '@/state/transactions/types'
import { removeTransactionFromWatcher } from '@/state/transactions/watcher'
import { AlertTriangleIcon, CheckGradientIcon, InfoCircleGradient, XIcon } from '@/svgs'

import { EmphasisButton } from '../buttons/Button'
import { TextIconButton } from '../buttons/IconButton'
import Highlight from '../highlight'
import { Paragraph, TextHeading } from '../typography'

interface ToastContentProps {
  closeToast?: () => void
  title: string
  description: string
  status: TransactionStatus
  hash?: string
  scanUrl?: string
  id: string
}

function ToastContent({ closeToast, title, description, status, hash, scanUrl, id }: ToastContentProps) {
  const handleClose = () => {
    closeToast?.()
    removeTransactionFromWatcher(id)
  }

  const getIconContent = () => {
    const isLoading = isPendingStatus(status)
    if (isLoading) {
      return (
        <Highlight className='flex items-center justify-center bg-primary-500/10'>
          <Spinner className='h-4 w-4' />
        </Highlight>
      )
    }
    if (status === 'error' || status === 'failed' || status === 'signature_rejected') {
      return (
        <Highlight className='flex items-center justify-center bg-error-500'>
          <InfoCircleGradient className='h-4 w-4 text-error-500' />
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

  const statusText = getTransactionStatusText(status)

  return (
    <div className='flex items-start justify-between gap-4'>
      <div className='flex items-start gap-4'>
        {getIconContent()}
        <div className='flex flex-col gap-1'>
          <TextHeading>{title}</TextHeading>
          <Paragraph className='text-sm'>{description}</Paragraph>
          {(status === 'error' || status === 'failed' || status === 'signature_rejected') && (
            <Paragraph className='text-sm text-error-500'>{statusText}</Paragraph>
          )}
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
      {closeToast && (
        <TextIconButton
          className='h-6 w-6 lg:h-6 lg:w-6'
          classNames='lg:h-4 lg:w-4'
          Icon={XIcon}
          onClick={handleClose}
        />
      )}
    </div>
  )
}

export function SingleTransactionWatcher() {
  const { data } = useTransactions()
  const { currentProject } = useProject()
  const scanUrl = currentProject?.chain?.blockExplorers?.default?.url
  const transactions = data?.transactions
  const groupTransactions = data?.groups
  const prevTransactions = useRef<Record<string, Transaction>>({})

  useEffect(() => {
    if (groupTransactions && Object.keys(groupTransactions).length > 0) {
      // Clear any existing toasts
      Object.keys(prevTransactions.current).forEach(id => {
        toast.dismiss(id)
      })
      return
    }

    // Update toasts for current transactions
    Object.entries(transactions || {}).forEach(([id, tx]) => {
      const statusText = getTransactionStatusText(tx.status)
      const title = tx.title || 'Transaction'
      const description = tx.description || statusText

      const type =
        tx.status === 'error' || tx.status === 'failed' || tx.status === 'signature_rejected'
          ? 'error'
          : tx.status === 'confirmed'
            ? 'success'
            : 'info'

      if (toast.isActive(id)) {
        toast.update(id, {
          render: props => (
            <ToastContent
              closeToast={props.closeToast}
              title={title}
              description={description}
              status={tx.status}
              hash={tx.hash}
              scanUrl={scanUrl}
              id={id}
            />
          ),
          type,
          isLoading: false,
          autoClose: false,
          icon: false,
        })
      } else {
        toast(
          props => (
            <ToastContent
              closeToast={props.closeToast}
              title={title}
              description={description}
              status={tx.status}
              hash={tx.hash}
              scanUrl={scanUrl}
              id={id}
            />
          ),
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
      if (!transactions?.[id]) {
        toast.dismiss(id)
      }
    })

    // Update ref for next comparison
    prevTransactions.current = transactions || {}
  }, [transactions, groupTransactions, scanUrl])

  return null
}
