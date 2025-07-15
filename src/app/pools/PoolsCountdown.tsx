'use client'

import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { unichain } from 'viem/chains'
import { useChainId } from 'wagmi'

interface PoolsCountdownProps {
  timestamp: number // unix seconds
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

export default function PoolsCountdown({ timestamp }: PoolsCountdownProps) {
  const chainId = useChainId()
  const [_currentTime, _setCurrentTime] = useState<number>(Math.floor(Date.now() / 1000))

  useEffect(() => {
    const interval = setInterval(() => {
      _setCurrentTime(Math.floor(Date.now() / 1000))
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  // Only show on unichain
  if (chainId !== unichain.id) {
    return null
  }

  // Calculate time remaining
  const getTimeRemaining = () => {
    const timeRemaining = Math.max(0, timestamp - _currentTime)

    return {
      days: Math.floor(timeRemaining / 86400),
      hours: Math.floor((timeRemaining % 86400) / 3600),
      minutes: Math.floor((timeRemaining % 3600) / 60),
      seconds: Math.floor(timeRemaining % 60),
    }
  }

  const timeLeft = getTimeRemaining()

  // If countdown has completed
  if (timestamp <= _currentTime) {
    return (
      <div className='flex flex-col items-center gap-4'>
        <h3 className='text-gradient-tertiary text-center text-xl font-bold'>Yield Farming Is Now Live!</h3>
        <motion.div
          className='h-2 w-32 rounded-full bg-primary-500'
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
        />
      </div>
    )
  }

  return (
    <div className='flex flex-col items-center gap-4'>
      <h3 className='text-gradient-tertiary text-center text-xl font-bold'>Yield Farming Launch Countdown</h3>

      <div className='flex flex-wrap justify-center gap-2'>
        <TimeUnit value={timeLeft.days} label='Days' />
        <Separator />
        <TimeUnit value={timeLeft.hours} label='Hours' />
        <Separator />
        <TimeUnit value={timeLeft.minutes} label='Minutes' />
        <Separator />
        <TimeUnit value={timeLeft.seconds} label='Seconds' />
      </div>

      <p className='text-center text-sm text-neutral-400'>Get ready to earn rewards from our gauges!</p>
    </div>
  )
}
