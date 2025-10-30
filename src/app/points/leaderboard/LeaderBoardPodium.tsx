'use client'

import Image from 'next/image'
import React from 'react'

import { type LeaderboardMode, modeToSortBy } from '@/app/points/SubLeaderboardTabs'
import { TextHeading } from '@/components/typography'
import { useProject } from '@/context/ProjectProvider'
import { LeaderboardEntry, usePointsLeaderboard } from '@/hooks/usePoints'
import { cn, formatAddress, formatPoints } from '@/lib/utils'
import { BronzeTrophyIcon, GoldTrophyIcon, SilverTrophyIcon } from '@/svgs'

interface PodiumProps {
  className?: string
  mode?: LeaderboardMode
}

interface PodiumPositionProps {
  entry: LeaderboardEntry
  rank: number
  stanceHeight: string
  userHeight: string
  prizeAmount: string
}

function PodiumPosition({ entry, rank, stanceHeight, userHeight, prizeAmount }: PodiumPositionProps) {
  const { currentProject } = useProject()
  return (
    <div className='relative'>
      <div className={cn('relative flex flex-col items-center gap-2', userHeight)}>
        <div className='relative'>
          <div>
            <Image
              src={`/projects/${currentProject.title.toLowerCase()}/${rank}Badge.png`}
              alt='coin'
              width={24}
              height={24}
              className='h-12 w-12 rounded-full border-2 border-neutral-500 bg-neutral-600 md:h-16 md:w-16'
            />
          </div>
        </div>

        <TextHeading className='text-center text-sm md:text-base'>{formatAddress(entry.user)}</TextHeading>

        <div className={cn('flex items-center justify-center')}>
          {rank === 1 ? (
            <GoldTrophyIcon className='size-8 md:size-10' />
          ) : rank === 2 ? (
            <SilverTrophyIcon className='size-8 md:size-10' />
          ) : (
            <BronzeTrophyIcon className='size-8 md:size-10' />
          )}
        </div>

        <div className='text-center text-xs font-medium text-neutral-300 md:text-sm'>
          {formatPoints(entry.combinedScore)} points
        </div>

        <div className='mt-2 flex flex-col items-center gap-1 md:mt-8'>
          {/* <div className='text-xs text-neutral-400'>Prize</div> */}
          <div className='flex items-center gap-1'>
            <Image src={currentProject.branding.pointsLogo} alt='coin' width={24} height={24} />
            <div className='text-base font-bold text-white md:text-xl'>{prizeAmount}</div>
          </div>
          <div className='text-xs text-neutral-400'>{formatAddress(entry.user)}</div>
        </div>
      </div>

      {/* Podium Stance */}
      <div
        className={cn(
          'absolute -left-[75px] bottom-0 -z-10 hidden rounded-lg shadow-lg md:block md:w-[250px]',
          stanceHeight,
        )}
      >
        <Image
          src={`/projects/${currentProject.title.toLowerCase()}/podium-stance.svg`}
          alt='podium'
          width={250}
          height={200}
        />
      </div>
    </div>
  )
}

export default function Podium({ className, mode = 'global' }: PodiumProps) {
  const { data: leaderboardData, isLoading, error } = usePointsLeaderboard(50, 0, modeToSortBy(mode))

  const extractTopThree = (data: LeaderboardEntry[] | undefined) => {
    if (!data || data.length === 0) return []
    return data.slice(0, 3)
  }

  const topThree = extractTopThree(leaderboardData)

  if (isLoading) {
    return (
      <div className={cn('mt-10 flex items-end justify-center gap-8 md:gap-48', className)}>
        {[1, 2, 3].map(i => (
          <div key={i} className='flex animate-pulse flex-col items-center gap-2'>
            <div className='h-12 w-12 rounded-full bg-neutral-700 md:h-16 md:w-16' />
            <div className='h-4 w-20 rounded bg-neutral-700' />
            <div className='h-8 w-8 rounded-lg bg-neutral-700 md:h-12 md:w-12' />
            <div className='h-3 w-16 rounded bg-neutral-700' />
            <div className='h-20 w-20 rounded-lg bg-neutral-700 md:h-24 md:w-32' />
          </div>
        ))}
      </div>
    )
  }

  if (error || topThree.length === 0) {
    return (
      <div className={cn('mt-10 flex items-end justify-center gap-8 md:gap-48', className)}>
        <div className='text-center text-neutral-400'>No leaderboard data available</div>
      </div>
    )
  }

  const podiumConfig = [
    {
      entry: topThree[1], // 2nd place (left)
      rank: 2,
      stanceHeight: 'h-24 md:h-36',
      userHeight: 'bottom-0 md:bottom-2',
      prizeAmount: 'Second',
    },
    {
      entry: topThree[0], // 1st place (center)
      rank: 1,
      stanceHeight: 'h-32 md:h-44',
      userHeight: 'bottom-6 md:bottom-10',
      prizeAmount: 'First',
    },
    {
      entry: topThree[2],
      rank: 3,
      stanceHeight: 'h-24 md:h-36',
      userHeight: 'bottom-0 md:bottom-2',
      prizeAmount: 'Third',
    },
  ]

  return (
    <>
      {topThree.length < 3 ? (
        <div />
      ) : (
        <div className={cn('mt-10 flex items-end justify-center gap-8 md:gap-48', className)}>
          {podiumConfig.map(config => (
            <div key={config.rank} className='flex flex-col items-center'>
              <PodiumPosition
                entry={config.entry}
                rank={config.rank}
                stanceHeight={config.stanceHeight}
                prizeAmount={config.prizeAmount}
                userHeight={config.userHeight}
              />
            </div>
          ))}
        </div>
      )}
    </>
  )
}
