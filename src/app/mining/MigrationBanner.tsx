'use client'

import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { polygon } from 'viem/chains'
import { useAccount, useChainId } from 'wagmi'

import { SupportedChainIds } from '@/config/chains'
import { PROTOCOL_TOKEN } from '@/config/tokens'
import { formatAmount } from '@/lib/utils'
import { useEcatexTracking } from '@/state/preMining/hooks'
import { XIcon } from '@/svgs'

const STORAGE_KEY = 'hide-polygon-migration-banner'

export default function MigrationBanner() {
  const { address } = useAccount()
  const chainId = useChainId() as SupportedChainIds
  const { data: ecatexData } = useEcatexTracking(address)
  const [isVisible, setIsVisible] = useState(false)
  const [dontShowAgain, setDontShowAgain] = useState(false)

  const token = PROTOCOL_TOKEN[chainId]
  const formattedBalance = formatAmount(ecatexData?.polygonEcatexBalance, false, 2)
  const isOnPolygon = chainId === polygon.id // Polygon mainnet

  // Check if banner should be shown
  useEffect(() => {
    // Show banner if user is on Polygon chain OR has polygon balance
    const hasPolygonBalance = ecatexData?.polygonEcatexBalance && ecatexData.polygonEcatexBalance > 0

    if (!isOnPolygon && !hasPolygonBalance) {
      setIsVisible(false)
      return
    }

    // Check if user has dismissed this banner permanently
    const hideForever = localStorage.getItem(STORAGE_KEY) === 'true'
    if (hideForever) {
      setIsVisible(false)
      return
    }

    setIsVisible(true)
  }, [ecatexData, chainId, isOnPolygon])

  const handleDismiss = () => {
    setIsVisible(false)
    if (dontShowAgain) {
      localStorage.setItem(STORAGE_KEY, 'true')
    }
  }

  const handleDontShowAgainChange = (checked: boolean) => {
    setDontShowAgain(checked)
  }

  if (!isVisible) return null

  return (
    <motion.div
      className='relative w-full rounded-xl border border-orange-500/30 bg-gradient-to-r from-orange-500/10 to-yellow-500/10 p-4'
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
    >
      {/* Close button */}
      <button
        onClick={handleDismiss}
        type='button'
        className='absolute right-3 top-3 rounded-full bg-neutral-800/50 p-2 text-neutral-300 transition-all hover:bg-neutral-700 hover:text-white'
        aria-label='Close banner'
      >
        <XIcon className='h-5 w-5 fill-white stroke-white text-white' color='white' />
      </button>

      <div className='mr-8 flex flex-col gap-3'>
        <div className='flex items-center gap-2'>
          <div className='h-2 w-2 rounded-full bg-orange-500' />
          <h3 className='text-lg font-semibold text-orange-400'>Migration Required</h3>
        </div>

        <div className='flex flex-col gap-2'>
          {isOnPolygon ? (
            <>
              <p className='text-neutral-200'>You're currently on Polygon network. We've migrated to Unichain!</p>
              <p className='text-sm text-neutral-300'>
                Don't worry - you haven't lost your Polygon rewards! You just need to stake on Unichain to claim them.
              </p>
              <p className='text-sm text-neutral-300'>
                <strong className='text-orange-400'>Action Required:</strong> Visit{' '}
                <a
                  href='https://app.catex.fi'
                  target='_blank'
                  rel='noopener noreferrer'
                  className='font-medium text-orange-400 underline hover:text-orange-300'
                >
                  app.catex.fi
                </a>{' '}
                to switch to Unichain and start earning rewards.
              </p>
            </>
          ) : (
            <>
              <p className='text-neutral-200'>
                We noticed you have{' '}
                <span className='inline-flex items-center gap-1 font-semibold text-orange-400'>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={token.logoURI} alt={token.symbol} className='h-4 w-4 rounded-full' />
                  {formattedBalance} {token.eSymbol}
                </span>{' '}
                on Polygon.
              </p>
              <p className='text-sm text-neutral-300'>
                <strong className='text-orange-400'>Action Required:</strong> We're migrating to Unichain! Visit{' '}
                <a
                  href='https://polygon.app.catex.fi'
                  target='_blank'
                  rel='noopener noreferrer'
                  className='font-medium text-orange-400 underline hover:text-orange-300'
                >
                  polygon.app.catex.fi
                </a>{' '}
                to migrate your tokens to Unichain and continue earning rewards.
              </p>
            </>
          )}
        </div>

        <div className='flex items-center gap-2'>
          <label className='flex cursor-pointer items-center gap-2 text-sm text-neutral-400'>
            <input
              type='checkbox'
              checked={dontShowAgain}
              onChange={e => handleDontShowAgainChange(e.target.checked)}
              className='h-3 w-3 rounded border-neutral-600 bg-neutral-800 text-orange-500 focus:ring-orange-500 focus:ring-offset-0'
            />
            Don't show this again
          </label>
        </div>
      </div>
    </motion.div>
  )
}
