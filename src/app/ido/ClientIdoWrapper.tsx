'use client'

import { useEffect, useState } from 'react'
import { unichain } from 'viem/chains'
import { useAccount, useChainId } from 'wagmi'

import ConnectButton from '@/components/buttons/ConnectButton'
import { SupportedChainIds } from '@/config/chains'
import { getIdoConfig } from '@/config/ido'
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
  const chainId = useChainId()
  const [_currentTime, _setCurrentTime] = useState<number>(Math.floor(Date.now() / 1000))
  const [forceRefreshCounter, setForceRefreshCounter] = useState(0)

  const idoConfig = getIdoConfig(chainId as SupportedChainIds)

  // Get start time from crowdsale or config
  const startTime =
    crowdsale?.startTime || (idoConfig?.startDate ? Math.floor(idoConfig.startDate.getTime() / 1000) : undefined)

  useEffect(() => {
    // Update current time every second
    // COMMENTED OUT: Timer functionality for postponement
    /*
    const interval = setInterval(() => {
      const now = Math.floor(Date.now() / 1000)
      setCurrentTime(now)

      // Check if we just crossed the startTime threshold
      // If we're within 2 seconds of crossing the threshold, force a data refresh
      if (startTime && (now === startTime || now === startTime + 1)) {
        refetch()
        setForceRefreshCounter(prev => prev + 1)
      }
    }, 1000)

    return () => clearInterval(interval)
    */
  }, [startTime, refetch])

  // Check if sale has started
  const saleStarted = startTime ? _currentTime >= startTime : false

  // Get token symbol for display
  // const tokenSymbol = crowdsale?.offeringToken?.symbol || idoConfig?.offeringToken?.symbol || 'Token'

  // Handle countdown completion
  const handleCountdownComplete = () => {
    // Force refetch when countdown completes
    refetch()
    // Update force refresh counter to trigger re-renders
    setForceRefreshCounter(prev => prev + 1)
  }

  // If no IDO is configured for this chain, show message
  if (!idoConfig?.enabled) {
    return (
      <div className='flex items-center justify-center rounded-xl border border-neutral-800 bg-neutral-900 p-8'>
        <p className='text-center text-neutral-400'>No IDO available on this chain.</p>
      </div>
    )
  }

  return (
    <>
      {/* Postponement Banner - COMMENTED OUT FOR TESTING */}
      {/* <div className='mb-4 rounded-lg border border-primary-600/50 bg-primary-900/20 p-4 text-center'>
        <h2 className='text-lg font-bold text-primary-400'>SALE POSTPONED</h2>
        <p className='text-primary-300'>This sale has been postponed until further notice</p>
      </div> */}

      {/* Main content */}
      <div className='overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900'>
        {/* Main content */}
        <IdoHeaderComponent crowdsale={crowdsale} />

        <div className='px-2 pb-4 md:px-6'>
          {/* Show CountdownComponent only on unichain, otherwise show static sale info */}
          {chainId === unichain.id ? (
            saleStarted && crowdsale ? (
              <UserFinanceComponent crowdsale={crowdsale} key={`finance-user-${forceRefreshCounter}`} />
            ) : (
              <IdoCountdownComponent
                crowdsale={crowdsale}
                onCountdownComplete={handleCountdownComplete}
                key={`countdown-${forceRefreshCounter}`}
              />
            )
          ) : null}

          {/* Connect wallet or actions - only show if we have a crowdsale contract and on unichain */}
          {crowdsale && chainId === unichain.id && (
            <>
              {!isConnected ? (
                <div className='mt-6'>
                  <ConnectButton className='w-full py-3 font-bold' />
                </div>
              ) : (
                <IdoActionsComponent crowdsale={crowdsale} key={`actions-${forceRefreshCounter}`} />
              )}
            </>
          )}

          {/* Show IDO details below actions when sale has started and we have contract data */}
          {saleStarted && crowdsale && chainId === unichain.id && (
            <IdoDetailsComponent
              crowdsale={crowdsale}
              className='mt-4'
              key={`finance-details-${forceRefreshCounter}`}
            />
          )}

          {/* Info section */}
          <div className='mt-6 rounded-lg bg-neutral-800/50 p-4'>
            <h3 className='mb-2 text-lg font-semibold text-white'>How to Participate</h3>
            <div className='space-y-2 text-sm text-neutral-300'>
              <p>1. Connect your wallet to the Unichain network</p>
              <p>2. Ensure you have sufficient $UNI tokens for participation</p>
              <p>3. Enter the amount you wish to commit</p>
              <p>4. Confirm your transaction</p>
              <p>5. Claim your tokens once the sale is finalized</p>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
