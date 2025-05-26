'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import Spinner from '@/components/spinner'
import { clearAllTransactionGroups } from '@/state/transactions/groups'
import { useTransactions } from '@/state/transactions/hooks'
import { TransactionGroup, TransactionStatus } from '@/state/transactions/types'
import { AlertTriangleIcon, CheckGradientIcon } from '@/svgs'

import Highlight from '../highlight'
import { Paragraph, TextHeading } from '../typography'

/**
 * @i18n
 * Transactions successful - closing in {{countdown}}s
 * Transactions failed - closing in {{countdown}}s
 */

interface CachedGroup extends TransactionGroup {
  removeAt: number
}

function PulsingDot() {
  return (
    <div className='relative h-4 w-4'>
      <div className='absolute h-4 w-4 rounded-full bg-primary-500/20'>
        <div className='absolute inset-0 animate-[ping_1.5s_cubic-bezier(0,0,0.2,1)_infinite] rounded-full bg-primary-500/40' />
      </div>
      <div className='absolute inset-[3px] rounded-full bg-primary-500 shadow-[0_0_8px_rgba(var(--primary-500),0.4)] blur-[1px]' />
    </div>
  )
}

function StepStatus({ status }: { status: TransactionStatus }) {
  if (status === 'pending' || status === 'submitted') {
    return (
      <Highlight className='flex items-center justify-center bg-primary-500/10'>
        <Spinner className='h-4 w-4' />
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
  if (status === 'error' || status === 'failed' || status === 'signature_rejected') {
    return (
      <Highlight className='flex items-center justify-center bg-error-500'>
        <AlertTriangleIcon className='h-4 w-4' />
      </Highlight>
    )
  }
  if (status === 'request_signature') {
    return (
      <Highlight className='flex items-center justify-center bg-primary-500/10'>
        <PulsingDot />
      </Highlight>
    )
  }
  return null
}

function GroupTransaction({ group, onClose }: { group: TransactionGroup; onClose: () => void }) {
  const [isExpanded, setIsExpanded] = useState(true)
  const [countdown, setCountdown] = useState<number | null>(null)
  const { t } = useTranslation()

  const isComplete = group.steps.every(step => step.status === 'confirmed')
  const hasFailed = group.steps.some(step => ['error', 'failed', 'signature_rejected'].includes(step.status))

  const hasChunkedTransactions = group.steps.some(
    step => step.description?.includes('Batch') || step.transactions.some(tx => tx.description?.includes('Batch')),
  )

  useEffect(() => {
    const cachedGroup = group as CachedGroup
    if ((isComplete || hasFailed) && cachedGroup.removeAt > 0) {
      const remainingTime = Math.ceil((cachedGroup.removeAt - Date.now()) / 1000)
      setCountdown(remainingTime)

      const timer = setInterval(() => {
        setCountdown(prev => {
          if (prev === null || prev <= 0) {
            clearInterval(timer)
            onClose()
            return null
          }
          return prev - 1
        })
      }, 1000)

      return () => clearInterval(timer)
    }
  }, [isComplete, hasFailed, onClose, group])

  const currentStep =
    group.steps.find(
      step => step.status === 'pending' || step.status === 'submitted' || step.status === 'request_signature',
    ) || group.steps[group.steps.length - 1]

  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 50 }}
      transition={{ duration: 0.2 }}
      className='w-full overflow-hidden rounded-lg bg-neutral-900/80 shadow-primary-500 ring-1 ring-primary-500/20 backdrop-blur-xl md:w-96'
    >
      {/* Header */}
      <div className='border-b border-neutral-800 p-4'>
        <div className='flex items-start justify-between'>
          <div className='flex items-center space-x-2'>
            <div className='flex flex-col space-y-1'>
              <TextHeading className={`font-semibold ${isExpanded ? 'text-lg' : 'text-base'}`}>
                {group.title}
              </TextHeading>
              {group.description && <Paragraph className='text-xs text-neutral-400'>{group.description}</Paragraph>}
            </div>
          </div>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            type='button'
            aria-label={isExpanded ? 'Collapse transaction details' : 'Expand transaction details'}
            className='rounded p-1 transition-colors hover:bg-neutral-800'
          >
            <motion.svg
              animate={{ rotate: isExpanded ? 0 : 180 }}
              transition={{ duration: 0.2 }}
              className='h-4 w-4 text-neutral-400'
              fill='none'
              viewBox='0 0 24 24'
              stroke='currentColor'
            >
              <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M19 9l-7 7-7-7' />
            </motion.svg>
          </button>
        </div>
      </div>

      {/* Chunking Info Message */}
      {hasChunkedTransactions && (
        <div className='border-b border-neutral-800 bg-primary-500/5 px-4 py-3'>
          <div className='flex items-start gap-2'>
            <div className='mt-0.5 shrink-0'>
              <svg className='h-4 w-4 text-primary-500' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
                />
              </svg>
            </div>
            <Paragraph className='text-xs leading-normal text-primary-500'>
              {t(
                'This transaction has been automatically split into smaller batches for optimal processing. Each batch will be processed sequentially to ensure reliable completion.',
              )}
            </Paragraph>
          </div>
        </div>
      )}

      {/* Minimized Status */}
      {!isExpanded && currentStep && (
        <div className='flex items-center justify-between border-b border-neutral-800 px-3 py-2'>
          <div className='flex flex-col'>
            <Paragraph className='text-xs font-medium leading-tight'>{currentStep.title}</Paragraph>
            {currentStep.description && (
              <Paragraph className='text-xs leading-none text-neutral-400'>{currentStep.description}</Paragraph>
            )}
          </div>
          <StepStatus status={currentStep.status} />
        </div>
      )}

      {/* Status Message */}
      <AnimatePresence>
        {countdown !== null && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className='border-b border-neutral-800'
          >
            <div
              className={`flex items-center justify-start gap-2 px-4 py-3 text-center text-sm ${
                isComplete ? 'text-success-500' : 'text-error-500'
              }`}
            >
              {' '}
              {isComplete ? (
                <CheckGradientIcon className='h-4 w-4 fill-success-500/40' />
              ) : (
                <AlertTriangleIcon className='h-4 w-4 fill-error-500' />
              )}
              <span>
                {isComplete
                  ? t('Transactions successful - closing in {{countdown}}s', { countdown })
                  : t('Transactions failed - closing in {{countdown}}s', { countdown })}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Expandable Content */}
      <motion.div
        animate={{ height: isExpanded ? 'auto' : 0 }}
        transition={{ duration: 0.2 }}
        className='overflow-hidden'
      >
        <div className='space-y-3 p-4'>
          {group.steps.map((step, index) => {
            const latestTransaction = step.transactions[step.transactions.length - 1]
            const { status } = step
            return (
              <div key={index} className='flex items-start justify-between'>
                <div className='flex flex-col'>
                  <Paragraph className='text-sm font-medium leading-tight'>{step.title}</Paragraph>
                  <Paragraph className='text-xs leading-none text-neutral-400'>
                    {step.description || latestTransaction?.description}
                  </Paragraph>
                  {(status === 'error' || status === 'failed' || status === 'signature_rejected') && (
                    <Paragraph className='mt-1 text-xs leading-none text-error-500'>
                      {status === 'signature_rejected' && t('Signature rejected')}
                      {status === 'failed' && t('Transaction failed')}
                      {status === 'error' && t('Transaction error')}
                    </Paragraph>
                  )}
                  {step.transactions.length > 1 && (
                    <div className='mt-1 space-y-0.5'>
                      {step.transactions
                        .filter(tx => tx.description && tx.description !== step.description)
                        .map((tx, txIndex) => (
                          <Paragraph key={txIndex} className='text-xs leading-none text-neutral-400'>
                            {tx.description}
                          </Paragraph>
                        ))}
                    </div>
                  )}
                </div>
                <StepStatus status={step.status} />
              </div>
            )
          })}
        </div>

        {/* Cancel Button */}
        <div className='border-t border-neutral-800 p-4'>
          <button
            onClick={onClose}
            type='button'
            className='w-full rounded-md bg-neutral-800 px-4 py-2 text-sm font-medium text-neutral-200 transition-colors hover:bg-neutral-700'
          >
            {t('Close Transaction Guide')}
          </button>
        </div>
      </motion.div>
    </motion.div>
  )
}

export function GroupTransactionWatcher() {
  const { data } = useTransactions()
  const [cachedGroups, setCachedGroups] = useState<Record<string, CachedGroup>>({})
  const CACHE_DURATION = 5000 // 5 seconds - matched with countdown timer

  // Track groups and cache them when they're removed
  useEffect(() => {
    const currentGroups = data?.groups || {}

    // Check for groups that were removed
    Object.entries(cachedGroups).forEach(([id, cached]) => {
      if (!currentGroups[id] && !cached.removeAt) {
        setCachedGroups(prev => ({
          ...prev,
          [id]: { ...cached, removeAt: Date.now() + CACHE_DURATION },
        }))
      }
    })

    // Add or update existing groups in cache
    Object.entries(currentGroups).forEach(([id, group]) => {
      setCachedGroups(prev => ({
        ...prev,
        [id]: { ...group, removeAt: prev[id]?.removeAt || 0 },
      }))
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data?.groups])

  // Cleanup expired cached groups - only run when there are groups to clean
  useEffect(() => {
    // If no cached groups, don't set up the interval
    if (Object.keys(cachedGroups).length === 0) return

    // Only set up interval if there are groups with removeAt timestamps
    const hasGroupsToRemove = Object.values(cachedGroups).some(group => group.removeAt > 0)
    if (!hasGroupsToRemove) return

    const interval = setInterval(() => {
      const now = Date.now()
      setCachedGroups(prev => {
        const updated = { ...prev }
        let hasChanges = false

        Object.entries(updated).forEach(([id, group]) => {
          if (group.removeAt && group.removeAt < now) {
            delete updated[id]
            hasChanges = true
          }
        })

        // Only update state if we actually removed something
        return hasChanges ? updated : prev
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [cachedGroups])

  const handleClose = (groupId: string) => {
    setCachedGroups(prev => {
      const { [groupId]: _, ...rest } = prev
      return rest
    })
    clearAllTransactionGroups()
  }

  return (
    <div className='fixed bottom-0 left-0 z-[9998] w-full space-y-4 p-4 md:bottom-4 md:left-4 md:w-auto md:p-0'>
      <AnimatePresence>
        {Object.entries(cachedGroups).map(([groupId, group]) => (
          <GroupTransaction key={groupId} group={group} onClose={() => handleClose(groupId)} />
        ))}
      </AnimatePresence>
    </div>
  )
}
