import BigNumber from 'bignumber.js'
import Image from 'next/image'
import React from 'react'
import { useAccount } from 'wagmi'

import { useProject } from '@/context/ProjectProvider'
import { usePointsLeaderboard } from '@/hooks/usePoints'
import { formatAmount, formatPoints } from '@/lib/utils'

interface PerpsDashboardProps {
  userTvl?: BigNumber
}

function PerpsDashboard({ userTvl }: PerpsDashboardProps) {
  const { address } = useAccount()
  const { currentProject } = useProject()
  const { data: leaderboardData } = usePointsLeaderboard()
  const userEntry = leaderboardData?.find(entry => entry.user.toLowerCase() === address?.toLowerCase())
  return (
    <div className='my-2 grid grid-cols-1 items-center gap-2 lg:grid-cols-4 lg:gap-6'>
      <div className='flex flex-col gap-2 lg:w-full'>
        <div className='flex items-center gap-4 rounded-xl bg-neutral-900 p-3 lg:p-6'>
          <Image src='/svgs/coins.svg' alt='coins' width={60} height={60} className='h-16 w-16' />
          <div className='flex flex-col gap-1'>
            <p className='text-xl font-medium'>$ {formatAmount(userTvl || 0, false, 2)}</p>
            <p className='text-sm text-neutral-400'>Active TVL</p>
          </div>
        </div>
      </div>
      <div className='flex flex-col gap-2 lg:w-full'>
        <div className='flex items-center gap-4 rounded-xl bg-neutral-900 p-3 lg:p-6'>
          <Image src='/svgs/points-star.svg' alt='points-star' width={60} height={60} className='h-16 w-16' />
          <div className='flex flex-col gap-1'>
            <p className='text-xl font-medium'>{formatPoints(userEntry?.pointsPoolShareEffective || 0)}</p>
            <p className='text-sm text-neutral-400'>LP Share Points</p>
          </div>
        </div>
      </div>
      <div className='flex flex-col gap-2 lg:w-full'>
        <div className='flex items-center gap-4 rounded-xl bg-neutral-900 p-3 lg:p-6'>
          <Image src='/svgs/coins-arrow.svg' alt='coins-and-arrows' width={60} height={60} className='h-16 w-16' />
          <div className='flex flex-col gap-1'>
            <p className='text-xl font-medium'>{formatPoints(userEntry?.totalPerpsPoints || 0)}</p>
            <p className='text-sm text-neutral-400'>Perps Points</p>
          </div>
        </div>
      </div>
      <div className='flex flex-col gap-2 lg:w-full'>
        <div className='flex items-center gap-4 rounded-xl bg-neutral-900 p-3 lg:p-6'>
          <Image
            src={currentProject.branding.pointsLogo}
            alt={`${currentProject.title} points logo`}
            width={60}
            height={60}
            className='h-16 w-16'
          />
          <div className='flex flex-col gap-1'>
            <p className='text-xl font-medium'>{formatPoints(userEntry?.combinedScore || 0)}</p>
            <p className='text-sm text-neutral-400'>Total Points</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PerpsDashboard
