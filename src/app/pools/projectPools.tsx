/* eslint-disable */
import Link from 'next/link'
import React from 'react'

import AprDisplay from '@/components/apr'
import Box from '@/components/box'
import IconGroup from '@/components/icongroup'
import Skeleton from '@/components/skeleton'
import { Paragraph, TextHeading } from '@/components/typography'
import { formatAmount } from '@/lib/utils'
import { Pool } from '@/state/pools'

function PoolSkeleton() {
  return (
    <Box className='flex h-[160px] w-[225px] flex-col gap-4'>
      <div className='flex items-start justify-between gap-4'>
        <div className='flex items-center gap-3'>
          <div className='flex -space-x-3'>
            <Skeleton className='h-8 w-8 rounded-full' />
            <Skeleton className='h-8 w-8 rounded-full' />
          </div>
          <Skeleton className='h-6 w-24' />
        </div>
      </div>
      <div className='flex flex-col gap-2'>
        <div className='flex items-center justify-between'>
          <Skeleton className='h-5 w-8' />
          <Skeleton className='h-5 w-16' />
        </div>
        <div className='flex items-center justify-between'>
          <Skeleton className='h-5 w-8' />
          <Skeleton className='h-5 w-16' />
        </div>
      </div>
    </Box>
  )
}

export default function ProjectPools({ pools, isLoading }: { pools?: Pool[]; isLoading?: boolean } = {}) {
  const shouldRender = isLoading || (pools && pools.length > 0)

  if (!shouldRender) return null

  return (
    <>
      <div className='flex items-center justify-between'>
        <h2>Our Top Pools</h2>
      </div>
      <div className='mt-4 flex items-center gap-8 overflow-auto pb-4'>
        {isLoading
          ? Array(4)
              .fill(0)
              .map((_, i) => <PoolSkeleton key={i} />)
          : pools.map(pool => (
              <Link href={`/pools/${pool.pairAddress}`} key={pool.address}>
                <Box className='flex h-[160px] w-[225px] cursor-pointer flex-col gap-4'>
                  <div className='flex items-start justify-between gap-4'>
                    <div className='flex items-center gap-3'>
                      <IconGroup
                        className='-space-x-3'
                        classNames={{
                          image: 'w-8 h-8',
                        }}
                        logo1={pool.token0.logoURI}
                        logo2={pool.token1.logoURI}
                      />
                      <div className='flex flex-col'>
                        <div className='flex items-start gap-5'>
                          <TextHeading className='text-base'>{pool.symbol.split(' ')[0]}</TextHeading>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className='flex flex-col gap-2'>
                    <div className='flex items-center justify-between'>
                      <Paragraph className='text-sm'>APR</Paragraph>
                      <div className='flex items-center gap-1'>
                        <AprDisplay
                          apr={`${formatAmount(
                            (Number(pool.gauge.apr) || 0) +
                              (pool.extraRewards || [])
                                .filter(reward => !reward.isFinished)
                                .reduce((sum, reward) => sum + (Number(reward.apr) || 0), 0),
                            true,
                          )}%`}
                          small
                          boosted={(pool.extraRewards || []).some(reward => !reward.isFinished)}
                        />
                      </div>
                    </div>
                    <div className='flex items-center justify-between'>
                      <Paragraph className='text-sm'>TVL</Paragraph>
                      <TextHeading className='text-sm'>${formatAmount(pool.gauge.tvl)}</TextHeading>
                    </div>
                  </div>
                </Box>
              </Link>
            ))}
      </div>
    </>
  )
}
