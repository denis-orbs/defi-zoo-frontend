'use client'

import { useAccount } from 'wagmi'

import RankIndicator from '@/components/points/RankIndicator'
import { usePointsLeaderboard } from '@/hooks/usePoints'
import { cn, formatAddress, formatPoints } from '@/lib/utils'

interface UserboardProps {
  className?: string
}

export default function Userboard({ className }: UserboardProps) {
  const { address } = useAccount()
  const { data: leaderboardData, isLoading, error } = usePointsLeaderboard()

  if (!address) {
    return null
  }

  if (isLoading) {
    return null
  }

  if (error || !leaderboardData) {
    return null
  }

  const userEntry = leaderboardData.find(entry => entry.user.toLowerCase() === address.toLowerCase())

  if (!userEntry) {
    return null
  }

  const formattedAddress = formatAddress(userEntry.user)
  const formattedPoints = formatPoints(userEntry.combinedScore)

  return (
    <div className={cn('flex w-full items-center justify-between rounded-xl bg-neutral-900 px-4 py-3', className)}>
      <div className='flex-shrink-0'>
        <RankIndicator rank={userEntry.rank} />
      </div>
      <div className='flex-1 px-4 text-sm text-white md:text-base'>
        <span className='font-medium'>{formattedAddress}</span>
        <span className='text-neutral-500'> (You)</span>
      </div>
      <div className='flex-shrink-0 text-sm font-medium text-white md:text-base'>{formattedPoints}</div>
    </div>
  )
}
