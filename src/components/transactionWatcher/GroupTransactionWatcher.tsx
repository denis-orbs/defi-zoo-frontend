'use client'

import { useEffect, useState } from 'react'

import Spinner from '@/components/spinner'
import { useTransactions } from '@/state/transactions/hooks'
import { TransactionGroup, TransactionStatus } from '@/state/transactions/types'
import { AlertTriangleIcon, CheckGradientIcon, InfoCircleGradient, XIcon } from '@/svgs'

import { TextIconButton } from '../buttons/IconButton'
import Highlight from '../highlight'
import { Paragraph, TextHeading } from '../typography'

interface CachedGroup extends TransactionGroup {
  removeAt: number
}

function StepStatus({ status, error }: { status: TransactionStatus; error?: string }) {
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
        <div className='flex items-center gap-2'>
          <AlertTriangleIcon className='h-4 w-4' />
          {error && <span className='text-xs'>{error}</span>}
        </div>
      </Highlight>
    )
  }
  if (status === 'request_signature') {
    return (
      <Highlight className='flex items-center justify-center bg-warn-700'>
        <InfoCircleGradient className='h-4 w-4' />
      </Highlight>
    )
  }
  return null
}

function GroupTransaction({ group, onClose }: { group: TransactionGroup; onClose: () => void }) {
  return (
    <div className='w-96 overflow-hidden rounded-lg bg-neutral-900/95 shadow-lg backdrop-blur-sm'>
      {/* Header */}
      <div className='border-b border-neutral-800 p-4'>
        <div className='flex items-start justify-between'>
          <div className='space-y-1'>
            <TextHeading className='text-lg font-semibold text-primary-500'>{group.title}</TextHeading>
            {group.description && <Paragraph className='text-xs text-neutral-400'>{group.description}</Paragraph>}
          </div>
          <TextIconButton className='h-6 w-6' classNames='h-4 w-4' Icon={XIcon} onClick={onClose} />
        </div>
      </div>

      {/* Content */}
      <div className='space-y-3 p-4'>
        {group.steps.map((step, index) => {
          const latestTransaction = step.transactions[step.transactions.length - 1]

          return (
            <div key={index} className='flex items-start justify-between'>
              <div className='flex flex-col'>
                <Paragraph className='text-sm font-medium leading-tight'>{step.title}</Paragraph>
                <Paragraph className='text-xs leading-none text-neutral-400'>
                  {step.description || latestTransaction?.description}
                </Paragraph>
                {step.transactions.length > 1 && (
                  <div className='mt-1 space-y-0.5'>
                    {step.transactions
                      .filter(tx => tx.description && tx.description !== step.description)
                      .map((tx, _txIndex) => (
                        <Paragraph key={tx.id} className='text-xs leading-none text-neutral-400'>
                          {tx.description}
                        </Paragraph>
                      ))}
                  </div>
                )}
              </div>
              <StepStatus status={step.status} error={latestTransaction?.error} />
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function GroupTransactionWatcher() {
  const { data } = useTransactions()
  const [cachedGroups, setCachedGroups] = useState<Record<string, CachedGroup>>({})
  const CACHE_DURATION = 20000 // 20 seconds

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
  }, [data?.groups, cachedGroups])

  // Cleanup expired cached groups
  useEffect(() => {
    if (Object.keys(cachedGroups).length === 0) return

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

        return hasChanges ? updated : prev
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [data?.groups, cachedGroups]) // Add cachedGroups to dependencies

  const handleClose = (groupId: string) => {
    setCachedGroups(prev => {
      const { [groupId]: _, ...rest } = prev
      return rest
    })
  }

  return (
    <div className='fixed bottom-4 left-4 z-50 space-y-4'>
      {Object.entries(cachedGroups).map(([groupId, group]) => (
        <GroupTransaction key={groupId} group={group} onClose={() => handleClose(groupId)} />
      ))}
    </div>
  )
}
