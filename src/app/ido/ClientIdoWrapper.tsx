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
          <div className='mt-6 rounded-lg bg-neutral-800/50 p-4'>
            <h3 className='mb-2 text-lg font-semibold text-white'>Sale Info – Your Early Access to CATEX</h3>
            <div className='space-y-2 text-sm text-neutral-300'>
              <p>
                The CATEX Native Sale is your exclusive opportunity to join early and align with the protocol before
                TGE. The best terms are reserved for early contributors.
              </p>
              <p>
                To join the whitelist phase, you must hold a{' '}
                <a
                  href='https://mirror.xyz/0xEC1e9f2f584e8924B5dD21B55f5b0f171e8fBEE2/KDsUCnfb2dKliS31zK_abKhR0w3wYCYzLmIyop24jBI'
                  target='_blank'
                  rel='noopener noreferrer'
                  className='text-primary-400 underline hover:text-primary-300'
                >
                  CATEX-0 NFT
                </a>
                . This NFT not only grants early access, but also qualifies you for a bonus veCATX airdrop and higher
                contribution limits.
              </p>
              <p>
                After the whitelist phase, remaining allocation will open to the public via first-come, first-served
                (FCFS).
              </p>
              <div className='mt-3'>
                <span className='font-semibold text-white'>Sale Details:</span>
                <ul className='ml-4 mt-1 list-disc'>
                  <li>Token Price: $0.10</li>
                  <li>Raise Target: $50,000</li>
                  <li>
                    Phases:
                    <ul className='ml-4 list-[circle]'>
                      <li>Whitelist (24 hours)</li>
                      <li>Public FCFS (until sold out)</li>
                    </ul>
                  </li>
                </ul>
              </div>
              <div className='mt-3'>
                <span className='font-semibold text-white'>Vesting Breakdown:</span>
                <ul className='ml-4 mt-1 list-disc'>
                  <li>25% unlocked at TGE</li>
                  <li>
                    Remaining 75% locked as veCATX, split across:
                    <ul className='ml-4 list-[circle]'>
                      <li>25% locked for 6 months</li>
                      <li>25% locked for 12 months</li>
                      <li>25% locked for 24 months</li>
                    </ul>
                  </li>
                </ul>
              </div>
              <div className='mt-3'>
                <span className='font-semibold text-white'>Bonus for Max-Locking:</span>
                <p className='mt-1'>
                  Participants can choose to max-lock 100% of their CATX as veCATX at claim to earn bonus tokens:
                </p>
                <ul className='ml-4 mt-1 list-disc'>
                  <li>+25% Bonus for whitelist contributors</li>
                  <li>+15% Bonus for public participants</li>
                </ul>
                <p className='mt-1'>
                  This bonus is airdropped post-TGE and rewards long-term alignment with the protocol.
                </p>
              </div>
            </div>
          </div>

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
