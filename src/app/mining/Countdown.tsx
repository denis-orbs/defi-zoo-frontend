'use client'

import { motion } from 'framer-motion'
import React, { useEffect, useState } from 'react'

interface CountdownProps {
  targetDate: string | number // ISO date string or unix timestamp in seconds
  title?: string
  onComplete?: () => void
  className?: string
}
// Separator component (animated dots)
function Separator() {
  return (
    <div className='mb-6 flex flex-col items-center justify-center self-center'>
      <motion.div
        className='my-1 h-2 w-2 rounded-full bg-current text-primary-500'
        animate={{ opacity: [0.3, 1, 0.3] }}
        transition={{ repeat: Infinity, duration: 2 }}
      />
      <motion.div
        className='my-1 h-2 w-2 rounded-full bg-current text-primary-500'
        animate={{ opacity: [0.3, 1, 0.3] }}
        transition={{ repeat: Infinity, duration: 2, delay: 1 }}
      />
    </div>
  )
}
// Enhanced TimeUnit component
function TimeUnit({ value, label, isEmpty = false }: { value: number; label: string; isEmpty?: boolean }) {
  const formattedValue = isEmpty ? '' : value.toString().padStart(2, '0')

  return (
    <div className='flex flex-col items-center'>
      <motion.div
        className='relative flex h-[70px] w-[70px] items-center justify-center overflow-hidden rounded-xl bg-neutral-800/90 p-2 text-center sm:h-[80px] sm:w-[80px] sm:p-3 md:h-[90px] md:w-[85px] md:p-4'
        whileHover={{ scale: 1.05 }}
        transition={{ type: 'spring', stiffness: 400, damping: 10 }}
      >
        {/* Gradient border effect - enhanced */}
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

        {/* Actual number - bigger and bolder */}
        <span className='text-gradient-tertiary relative z-10 text-2xl font-bold sm:text-3xl md:text-4xl'>
          {formattedValue}
        </span>
      </motion.div>

      <span className='mt-2 text-xs font-medium text-neutral-300 sm:text-sm md:text-base'>{label}</span>
    </div>
  )
}

export default function Countdown({ targetDate, title = '', onComplete, className = '' }: CountdownProps) {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    completed: false,
  })
  const isEmpty = !targetDate

  useEffect(() => {
    // Function to parse the target date correctly
    const getTargetTimestamp = () => {
      if (!targetDate) {
        return 0
      }

      if (typeof targetDate === 'string') {
        // If it's a date string
        return new Date(targetDate).getTime()
      }
      if (typeof targetDate === 'number') {
        // If it's already a timestamp (in ms)
        if (targetDate > 1_000_000_000_000) {
          // Greater than year 2001 in ms
          return targetDate
        }
        // Timestamp in seconds - convert to ms
        return targetDate * 1000
      }
      // Fallback
      return 0
    }

    const calculateTimeLeft = () => {
      const targetTime = getTargetTimestamp()
      const now = Date.now()
      const difference = targetTime - now

      if (difference <= 0) {
        if (!timeLeft.completed && onComplete) {
          onComplete()
        }
        return { days: 0, hours: 0, minutes: 0, seconds: 0, completed: true }
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24))
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((difference % (1000 * 60)) / 1000)

      return { days, hours, minutes, seconds, completed: false }
    }

    // Initial calculation
    setTimeLeft(calculateTimeLeft())

    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft())
    }, 1000)

    return () => clearInterval(timer)
  }, [targetDate, onComplete, timeLeft.completed])

  return (
    <div className={`flex flex-col items-center ${className}`}>
      {title && <h3 className='text-gradient-tertiary mb-6 text-2xl font-medium'>{title}</h3>}

      <div className='xs:gap-3 flex flex-wrap justify-center gap-2 sm:gap-4 md:gap-5'>
        <TimeUnit value={timeLeft.days} label='Days' isEmpty={isEmpty} />
        <Separator />
        <TimeUnit value={timeLeft.hours} label='Hours' isEmpty={isEmpty} />
        <Separator />
        <TimeUnit value={timeLeft.minutes} label='Minutes' isEmpty={isEmpty} />
        <Separator />
        <TimeUnit value={timeLeft.seconds} label='Seconds' isEmpty={isEmpty} />
      </div>
    </div>
  )
}
