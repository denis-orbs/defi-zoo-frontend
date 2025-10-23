import { useQuery } from '@tanstack/react-query'
import Image from 'next/image'
import React from 'react'
import { useAccount, useChainId } from 'wagmi'

import { usePointsLeaderboard } from '@/hooks/usePoints'
import { formatAmount, formatPoints } from '@/lib/utils'
import { fetchStats } from '@/modules/Home/Stats'

function PerpsDashboard() {
  const chainId = useChainId()
  const { data: protocolData } = useQuery({
    queryKey: ['protocol total stats', chainId],
    queryFn: () => fetchStats(chainId),
  })
  const { address } = useAccount()
  const { data: leaderboardData, isLoading, error } = usePointsLeaderboard()
  const userEntry = leaderboardData?.find(entry => entry.user.toLowerCase() === address?.toLowerCase())
  return (
    <div className='my-2 grid grid-cols-1 items-center gap-2 lg:grid-cols-4 lg:gap-6'>
      <div className='flex flex-col gap-2 lg:w-full'>
        <div className='flex items-center gap-4 rounded-xl bg-neutral-900 p-3 lg:p-6'>
          <Image src='/svgs/coins.svg' alt='coins' width={60} height={60} className='h-16 w-16' />
          <div className='flex flex-col gap-1'>
            <p className='text-xl font-medium'>
              $ {formatAmount(isLoading || error ? 0 : protocolData?.tvl, false, 2)}
            </p>
            <p className='text-sm text-neutral-400'>Active TVL</p>
          </div>
        </div>
      </div>
      <div className='flex flex-col gap-2 lg:w-full'>
        <div className='flex items-center gap-4 rounded-xl bg-neutral-900 p-3 lg:p-6'>
          <Image src='/svgs/coins-arrow.svg' alt='coins-and-arrows' width={60} height={60} className='h-16 w-16' />
          <div className='flex flex-col gap-1'>
            <p className='text-xl font-medium'>
              $ {formatAmount(isLoading || error ? 0 : protocolData?.totalVolume, false, 2)}
            </p>
            <p className='text-sm text-neutral-400'>Spot Trade Volume</p>
          </div>
        </div>
      </div>
      <div className='flex flex-col gap-2 lg:w-full'>
        <div className='flex items-center gap-4 rounded-xl bg-neutral-900 p-3 lg:p-6'>
          <Image src='/svgs/points-star.svg' alt='points-star' width={60} height={60} className='h-16 w-16' />
          <div className='flex flex-col gap-1'>
            <p className='text-xl font-medium'>{formatPoints(userEntry?.combinedScore || 0)}</p>
            <p className='text-sm text-neutral-400'>Points</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PerpsDashboard
