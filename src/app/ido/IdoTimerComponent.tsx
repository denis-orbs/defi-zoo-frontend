'use client'

import { useEffect, useState } from 'react'
import { useChainId } from 'wagmi'

import { SupportedChainIds } from '@/config/chains'
import { getIdoConfig } from '@/config/ido'
import { Crowdsale } from '@/state/crowdsale/types'

interface IdoTimerComponentProps {
  crowdsale?: Crowdsale
  isPostponed?: boolean
}

export function IdoTimerComponent({ crowdsale, isPostponed = false }: IdoTimerComponentProps) {
  const [_currentTime, _setCurrentTime] = useState<number>(Math.floor(Date.now() / 1000))
  const chainId = useChainId()
  const idoConfig = getIdoConfig(chainId as SupportedChainIds)

  useEffect(() => {
    // Update current time every second - COMMENTED OUT for postponement
    // if (!isPostponed) {
    //   const interval = setInterval(() => {
    //     setCurrentTime(Math.floor(Date.now() / 1000))
    //   }, 1000)
    //   return () => clearInterval(interval)
    // }
  }, [isPostponed])

  // Calculate countdown
  const getCountdown = () => {
    // If postponed, return zeros
    if (isPostponed) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, label: 'Postponed', isLoading: false }
    }

    // Get start and end time from crowdsale or config
    const startTime =
      crowdsale?.startTime || (idoConfig?.startDate ? Math.floor(idoConfig.startDate.getTime() / 1000) : undefined)
    const endTime = crowdsale?.endTime || (startTime ? startTime + 30 * 24 * 60 * 60 : undefined) // Default 30 days duration

    if (!startTime || !endTime) {
      return { days: 0, hours: 0, minutes: 0, seconds: 0, label: '', isLoading: true }
    }

    let timeRemaining: number
    let label: string

    if (_currentTime < startTime) {
      // Sale hasn't started yet
      timeRemaining = startTime - _currentTime
      label = 'Starts in:'
    } else if (_currentTime < endTime) {
      // Sale is active
      timeRemaining = endTime - _currentTime
      label = 'Ends in:'
    } else {
      // Sale has ended
      return { days: 0, hours: 0, minutes: 0, seconds: 0, label: 'Ended', isLoading: false }
    }

    const days = Math.floor(timeRemaining / 86400)
    const hours = Math.floor((timeRemaining % 86400) / 3600)
    const minutes = Math.floor((timeRemaining % 3600) / 60)
    const seconds = Math.floor(timeRemaining % 60)

    return { days, hours, minutes, seconds, label, isLoading: false }
  }

  const countdown = getCountdown()

  // Format number to always have 2 digits
  const formatNumber = (num: number): string => (num < 10 ? `0${num}` : `${num}`)

  // Render skeleton timer
  if (countdown.isLoading && !isPostponed) {
    return (
      <div className='flex flex-col items-end'>
        <div className='h-4 w-16 animate-pulse rounded bg-neutral-700' />
        <div className='mt-1 flex gap-1'>
          {[...Array(4)].map((_, i) => (
            <div key={i} className='flex flex-col items-center'>
              <div className='h-[28px] w-[28px] animate-pulse rounded-md bg-neutral-700' />
              <div className='mt-0.5 h-2 w-2 animate-pulse rounded bg-neutral-700' />
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className='flex flex-col items-end'>
      <div className='text-xs text-neutral-400'>{countdown.label}</div>
      {countdown.label !== 'Ended' && countdown.label !== 'Postponed' ? (
        <div className='flex gap-1 text-center'>
          <div className='flex flex-col items-center'>
            <div className='flex h-[32px] w-[32px] items-center justify-center rounded-md bg-neutral-800/70 px-1'>
              <div className='text-sm font-bold'>{formatNumber(countdown.days)}</div>
            </div>
            <div className='text-[9px] text-neutral-400'>D</div>
          </div>
          <div className='flex flex-col items-center'>
            <div className='flex h-[32px] w-[32px] items-center justify-center rounded-md bg-neutral-800/70 px-1'>
              <div className='text-sm font-bold'>{formatNumber(countdown.hours)}</div>
            </div>
            <div className='text-[9px] text-neutral-400'>H</div>
          </div>
          <div className='flex flex-col items-center'>
            <div className='flex h-[32px] w-[32px] items-center justify-center rounded-md bg-neutral-800/70 px-1'>
              <div className='text-sm font-bold'>{formatNumber(countdown.minutes)}</div>
            </div>
            <div className='text-[9px] text-neutral-400'>M</div>
          </div>
          <div className='flex flex-col items-center'>
            <div className='flex h-[32px] w-[32px] items-center justify-center rounded-md bg-neutral-800/70 px-1'>
              <div className='text-sm font-bold'>{formatNumber(countdown.seconds)}</div>
            </div>
            <div className='text-[9px] text-neutral-400'>S</div>
          </div>
        </div>
      ) : countdown.label === 'Postponed' ? (
        <div className='flex gap-1 text-center'>
          <div className='flex flex-col items-center'>
            <div className='flex h-[32px] w-[32px] items-center justify-center rounded-md bg-neutral-800/70 px-1'>
              <div className='text-sm font-bold'>00</div>
            </div>
            <div className='text-[9px] text-neutral-400'>D</div>
          </div>
          <div className='flex flex-col items-center'>
            <div className='flex h-[32px] w-[32px] items-center justify-center rounded-md bg-neutral-800/70 px-1'>
              <div className='text-sm font-bold'>00</div>
            </div>
            <div className='text-[9px] text-neutral-400'>H</div>
          </div>
          <div className='flex flex-col items-center'>
            <div className='flex h-[32px] w-[32px] items-center justify-center rounded-md bg-neutral-800/70 px-1'>
              <div className='text-sm font-bold'>00</div>
            </div>
            <div className='text-[9px] text-neutral-400'>M</div>
          </div>
          <div className='flex flex-col items-center'>
            <div className='flex h-[32px] w-[32px] items-center justify-center rounded-md bg-neutral-800/70 px-1'>
              <div className='text-sm font-bold'>00</div>
            </div>
            <div className='text-[9px] text-neutral-400'>S</div>
          </div>
        </div>
      ) : (
        <div className='rounded-md bg-neutral-800/70 px-2 py-1 text-xs font-medium text-neutral-400'>Sale ended</div>
      )}
    </div>
  )
}
