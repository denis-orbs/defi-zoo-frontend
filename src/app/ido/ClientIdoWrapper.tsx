'use client'

import { useEffect, useState } from 'react'
import { useAccount } from 'wagmi'

import ConnectButton from '@/components/buttons/ConnectButton'
import { useCrowdsale } from '@/state/crowdsale'
import { Crowdsale } from '@/state/crowdsale/types'

import { IdoActionsComponent } from './IdoActionsComponent'
import { IdoCountdownComponent } from './IdoCountdownComponent'
import { IdoDetailsComponent, UserFinanceComponent } from './IdoFinanceComponent'
import { IdoHeaderComponent } from './IdoHeaderComponent'

interface ClientIdoWrapperProps {
  initialData?: Crowdsale
}

export function ClientIdoWrapper({ initialData }: ClientIdoWrapperProps) {
  const { data: crowdsale, refetch } = useCrowdsale({ initialData })
  const { isConnected } = useAccount()
  const [currentTime, setCurrentTime] = useState<number>(Math.floor(Date.now() / 1000))
  const [forceRefreshCounter, setForceRefreshCounter] = useState(0)

  useEffect(() => {
    // Update current time every second
    const interval = setInterval(() => {
      const now = Math.floor(Date.now() / 1000)
      setCurrentTime(now)

      // Check if we just crossed the startTime threshold
      // If we're within 2 seconds of crossing the threshold, force a data refresh
      if (crowdsale?.startTime && (now === crowdsale.startTime || now === crowdsale.startTime + 1)) {
        refetch()
        setForceRefreshCounter(prev => prev + 1)
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [crowdsale?.startTime, refetch])

  // Check if sale has started
  const saleStarted = currentTime >= (crowdsale?.startTime || 0)

  // Get token symbol for display
  const tokenSymbol = crowdsale?.offeringToken?.symbol || 'Token'

  // Handle countdown completion
  const handleCountdownComplete = () => {
    // Force refetch when countdown completes
    refetch()
    // Update force refresh counter to trigger re-renders
    setForceRefreshCounter(prev => prev + 1)
  }

  return (
    <div className='overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900'>
      {/* Main content */}
      <IdoHeaderComponent crowdsale={crowdsale} />

      <div className='px-2 pb-4 md:px-6'>
        {/* Show CountdownComponent when sale hasn't started, otherwise show UserFinanceComponent */}
        {saleStarted ? (
          <UserFinanceComponent crowdsale={crowdsale} key={`finance-user-${forceRefreshCounter}`} />
        ) : (
          <IdoCountdownComponent
            crowdsale={crowdsale}
            onCountdownComplete={handleCountdownComplete}
            key={`countdown-${forceRefreshCounter}`}
          />
        )}

        {/* Connect wallet or actions */}
        {!isConnected ? (
          <div className='mt-6'>
            <ConnectButton className='w-full py-3 font-bold' />
          </div>
        ) : (
          <IdoActionsComponent crowdsale={crowdsale} key={`actions-${forceRefreshCounter}`} />
        )}

        {/* Show IDO details below actions when sale has started */}
        {saleStarted && (
          <IdoDetailsComponent crowdsale={crowdsale} className='mt-4' key={`finance-details-${forceRefreshCounter}`} />
        )}

        {/* Info section */}
        <div className='mt-8 flex items-center justify-center gap-2 text-sm text-neutral-400'>
          <span>What are the benefits of ve{tokenSymbol}?</span>
          <div className='flex h-5 w-5 items-center justify-center rounded-full bg-primary-500 text-xs text-buttonText'>
            ?
          </div>
        </div>
      </div>
    </div>
  )
}
