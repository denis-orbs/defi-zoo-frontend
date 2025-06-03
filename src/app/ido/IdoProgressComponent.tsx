'use client'

import Image from 'next/image'
import { useEffect, useState } from 'react'

import ProgressBar from '@/components/loadingBar'
import { formatAmount } from '@/lib/utils'
import { Crowdsale } from '@/state/crowdsale/types'

interface IdoProgressComponentProps {
  crowdsale: Crowdsale
  className?: string
}

export function IdoProgressComponent({ crowdsale, className = '' }: IdoProgressComponentProps) {
  const [currentTime, setCurrentTime] = useState<number>(Math.floor(Date.now() / 1000))

  useEffect(() => {
    // Update current time every second
    const interval = setInterval(() => {
      setCurrentTime(Math.floor(Date.now() / 1000))
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  // Get token symbols for display
  const paymentSymbol = crowdsale?.paymentToken?.symbol

  // Calculate progress percentage toward goal
  const fundingGoal = parseFloat(crowdsale?.totalTokens || '0') * parseFloat(crowdsale?.rate || '0')
  const progressPercentage =
    !fundingGoal || fundingGoal === 0
      ? 0
      : Math.min((parseFloat(crowdsale?.commitmentsTotal || '0') / fundingGoal) * 100, 100)

  // Check if sale has started
  const saleStarted = currentTime >= (crowdsale?.startTime || 0)
  const saleEnded = currentTime >= (crowdsale?.endTime || 0)

  return (
    <div className={`rounded-lg bg-neutral-800/50 p-4 ${className}`}>
      <div className='mb-2 flex items-center justify-center gap-2 text-center text-lg font-bold sm:text-xl'>
        {crowdsale ? (
          <>
            {formatAmount(crowdsale?.commitmentsTotal || '0')} / {formatAmount(String(fundingGoal))}
            <div className='flex items-center gap-1'>
              {crowdsale?.paymentToken?.logoURI ? (
                <Image src={crowdsale.paymentToken.logoURI} alt={paymentSymbol} width={16} height={16} />
              ) : (
                <div className='h-4 w-4 animate-pulse rounded-full bg-neutral-700' />
              )}
              {paymentSymbol}
            </div>
          </>
        ) : (
          <div className='h-6 w-48 animate-pulse rounded bg-neutral-700' />
        )}
      </div>

      {crowdsale ? (
        <ProgressBar
          progress={progressPercentage}
          glow={saleStarted && !saleEnded}
          className='overflow-hidden rounded-full bg-neutral-800'
        />
      ) : (
        <div className='h-4 w-full animate-pulse rounded-full bg-neutral-700' />
      )}

      <div className='mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-400'>
        <div>Funding Progress</div>
        {crowdsale ? (
          <div>{progressPercentage.toFixed(2)}% of goal reached</div>
        ) : (
          <div className='h-3 w-32 animate-pulse rounded bg-neutral-700' />
        )}
      </div>
    </div>
  )
}
