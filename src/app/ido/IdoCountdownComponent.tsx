'use client'

import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { useChainId } from 'wagmi'

import { SupportedChainIds } from '@/config/chains'
import { getIdoConfig } from '@/config/ido'
import { Crowdsale } from '@/state/crowdsale/types'

interface IdoCountdownComponentProps {
  crowdsale?: Crowdsale
  onCountdownComplete?: () => void
  isPostponed?: boolean
}

// Separator component (animated dots)
function Separator() {
  return (
    <div className='flex flex-col items-center justify-center self-center px-1'>
      <motion.div
        className='my-0.5 h-1.5 w-1.5 rounded-full bg-current text-primary-500'
        animate={{ opacity: [0.3, 1, 0.3] }}
        transition={{ repeat: Infinity, duration: 2 }}
      />
      <motion.div
        className='my-0.5 h-1.5 w-1.5 rounded-full bg-current text-primary-500'
        animate={{ opacity: [0.3, 1, 0.3] }}
        transition={{ repeat: Infinity, duration: 2, delay: 1 }}
      />
    </div>
  )
}

// TimeUnit component
function TimeUnit({ value, label }: { value: number; label: string }) {
  const formattedValue = value.toString().padStart(2, '0')

  return (
    <div className='flex flex-col items-center'>
      <motion.div
        className='relative flex h-[60px] w-[60px] items-center justify-center overflow-hidden rounded-xl bg-neutral-800/90 p-2 text-center'
        whileHover={{ scale: 1.05 }}
        transition={{ type: 'spring', stiffness: 400, damping: 10 }}
      >
        {/* Gradient border effect */}
        <div className='to-tertiary-500 absolute inset-0 rounded-xl bg-gradient-to-br from-primary-400 opacity-25' />

        {/* Pulsing border effect */}
        <motion.div
          className='absolute inset-0 rounded-xl border border-primary-500/50'
          animate={{
            boxShadow: [
              '0 0 0px rgba(var(--color-primary-500-rgb), 0.2)',
              '0 0 10px rgba(var(--color-primary-500-rgb), 0.6)',
              '0 0 0px rgba(var(--color-primary-500-rgb), 0.2)',
            ],
          }}
          transition={{
            repeat: Infinity,
            duration: 3,
            ease: 'easeInOut',
          }}
        />

        {/* Glowing background effect */}
        <motion.div
          className='to-tertiary-500/20 absolute inset-0 rounded-xl bg-gradient-to-br from-primary-500/20'
          animate={{
            opacity: [0.2, 0.5, 0.2],
          }}
          transition={{
            repeat: Infinity,
            duration: 3,
            ease: 'easeInOut',
          }}
        />

        {/* Actual number */}
        <span className='text-gradient-tertiary relative z-10 text-xl font-bold'>{formattedValue}</span>
      </motion.div>

      <span className='mt-1 text-xs font-medium text-neutral-300'>{label}</span>
    </div>
  )
}

export function IdoCountdownComponent({
  crowdsale,
  onCountdownComplete,
  isPostponed = false,
}: IdoCountdownComponentProps) {
  const [_currentTime, _setCurrentTime] = useState<number>(Math.floor(Date.now() / 1000))
  const [hasCompletedCountdown, setHasCompletedCountdown] = useState(false)
  const chainId = useChainId()
  const idoConfig = getIdoConfig(chainId as SupportedChainIds)

  // Get start time from crowdsale or config -- Commented out to use manual timestamp
  // const startTime =
  //   crowdsale?.startTime || (idoConfig?.startDate ? Math.floor(idoConfig.startDate.getTime() / 1000) : undefined)

  // MANUAL TIMESTAMP: Set your desired start time here (Unix timestamp in seconds)
  const startTime = 1752498000
  const tokenSymbol = crowdsale?.offeringToken?.symbol || idoConfig?.offeringToken?.symbol || 'Token'

  useEffect(() => {
    // Update current time every second - ENABLED for manual timestamp
    if (!isPostponed) {
      const interval = setInterval(() => {
        _setCurrentTime(Math.floor(Date.now() / 1000))
      }, 1000)
      return () => clearInterval(interval)
    }
  }, [isPostponed])

  useEffect(() => {
    if (!startTime || isPostponed) return

    // Check if we've reached or passed the start time
    if (_currentTime >= startTime && !hasCompletedCountdown) {
      setHasCompletedCountdown(true)
      if (onCountdownComplete) {
        onCountdownComplete()
      }
    }
  }, [_currentTime, startTime, hasCompletedCountdown, onCountdownComplete, isPostponed])

  // Calculate time remaining
  const getTimeRemaining = () => {
    if (!startTime || isPostponed) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0 }
    }

    const timeRemaining = Math.max(0, startTime - _currentTime)

    return {
      days: Math.floor(timeRemaining / 86400),
      hours: Math.floor((timeRemaining % 86400) / 3600),
      minutes: Math.floor((timeRemaining % 3600) / 60),
      seconds: Math.floor(timeRemaining % 60),
    }
  }

  const timeLeft = getTimeRemaining()

  // If we don't have start time from either source, show loading
  if (!startTime && !isPostponed) {
    return (
      <div className='flex w-full flex-col items-center justify-center space-y-4 rounded-lg bg-neutral-800 p-6'>
        <div className='h-6 w-64 animate-pulse rounded bg-neutral-700' />
        <div className='flex justify-center gap-2'>
          {[...Array(4)].map((_, i) => (
            <div key={i} className='h-16 w-16 animate-pulse rounded-xl bg-neutral-700' />
          ))}
        </div>
      </div>
    )
  }

  // If countdown has completed and not postponed
  if (hasCompletedCountdown && !isPostponed) {
    return (
      <div className='my-2 space-y-3'>
        <div className='flex w-full flex-col items-center space-y-4 rounded-lg bg-neutral-800 p-6'>
          <h3 className='text-gradient-tertiary text-center text-xl font-bold'>{tokenSymbol} Sale Is Now Live!</h3>
          <p className='text-center text-sm text-neutral-400'>The sale has started! You can now participate.</p>
          <motion.div
            className='h-2 w-32 rounded-full bg-primary-500'
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
          />
        </div>
      </div>
    )
  }

  return (
    <div className='my-2 space-y-3'>
      <div className='flex w-full flex-col items-center space-y-4 rounded-lg bg-neutral-800 p-6'>
        <h3 className='text-gradient-tertiary text-center text-xl font-bold'>
          {isPostponed ? `${tokenSymbol} Sale Postponed` : `$${tokenSymbol} Sale Starting Soon`}
        </h3>

        <div className='flex flex-wrap justify-center gap-2'>
          <TimeUnit value={timeLeft.days} label='Days' />
          <Separator />
          <TimeUnit value={timeLeft.hours} label='Hours' />
          <Separator />
          <TimeUnit value={timeLeft.minutes} label='Minutes' />
          <Separator />
          <TimeUnit value={timeLeft.seconds} label='Seconds' />
        </div>

        <p className='text-center text-sm text-neutral-400'>
          {isPostponed
            ? `The ${tokenSymbol} token sale has been postponed until further notice.`
            : `Get ready to participate in the $${tokenSymbol} token sale!`}
        </p>
      </div>
    </div>
  )
}
