import BigNumber from 'bignumber.js'
import Image from 'next/image'

import { EmphasisButton } from '@/components/buttons/Button'
import IconGroup from '@/components/icongroup'
import { SortOption } from '@/components/table/SortOption'
import { Paragraph } from '@/components/typography'
import { formatAmount } from '@/lib/utils'

export function calculateApr(pool, protocolTokenPrice) {
  if (!pool || !protocolTokenPrice) return '~'

  // Get seconds per year
  const SECONDS_PER_YEAR = 365 * 24 * 60 * 60

  // Calculate rewards per year in protocol tokens
  const rewardsPerSecond = pool.rewardsPerSecond?.dividedBy(1e18).toNumber() || 0
  const rewardsPerYear = rewardsPerSecond * SECONDS_PER_YEAR

  // Calculate rewards per year in USD
  const rewardsPerYearUsd = rewardsPerYear * (protocolTokenPrice || 0)

  // Get total staked in USD
  const totalStakedUsd = pool.totalStaked
    ? pool.totalStaked
        .dividedBy(1e18)
        .times(pool.lpPrice || 0)
        .toNumber()
    : 0

  // Calculate APR
  if (totalStakedUsd === 0) return '∞'

  const apr = (rewardsPerYearUsd / totalStakedUsd) * 100

  // Return formatted APR with 2 decimal places
  return Math.min(apr, 10000).toFixed(2)
}

export function sortPools(poolsData, sortOption: SortOption, protocolTokenPrice) {
  return [...poolsData].sort((a, b) => {
    if (sortOption.value === 'totalStaked') {
      const totalStakedA = a.totalStakedUsdNum || 0
      const totalStakedB = b.totalStakedUsdNum || 0
      return sortOption.isDesc ? totalStakedB - totalStakedA : totalStakedA - totalStakedB
    }
    if (sortOption.value === 'multiplier') {
      return sortOption.isDesc
        ? Number(b.allocPoint) - Number(a.allocPoint)
        : Number(a.allocPoint) - Number(b.allocPoint)
    }
    if (sortOption.value === 'apr') {
      const aprA = parseFloat(calculateApr(a, protocolTokenPrice) || '0')
      const aprB = parseFloat(calculateApr(b, protocolTokenPrice) || '0')
      return sortOption.isDesc ? aprB - aprA : aprA - aprB
    }
    return 0
  })
}

export function formatPoolsData(poolsData, isLoading, protocolTokenPrice, onManage) {
  return poolsData.map(pool => {
    // Add null check for totalStaked
    const totalStakedBN =
      pool.totalStaked && BigNumber.isBigNumber(pool.totalStaked)
        ? pool.totalStaked
        : new BigNumber((pool.totalStaked || 0).toString())

    const totalStakedNum = Number(totalStakedBN.dividedBy(1e18).toString())
    const totalStakedUsdNum = Number(
      totalStakedBN
        .dividedBy(1e18)
        .times(pool.lpPrice || 0)
        .toString(),
    )

    return {
      pool: (
        <div className='flex items-center gap-3'>
          {pool.type?.toLowerCase() === 'yieldiq' ? (
            <Image
              src={pool.depositToken === pool.token0?.symbol ? pool.token0?.logoURI : pool.token1?.logoURI}
              alt='token'
              width={28}
              height={28}
              className='rounded-full'
            />
          ) : (
            <IconGroup
              className='-space-x-2'
              classNames={{
                image: 'outline-2 w-7 h-7',
              }}
              logo1={pool?.token0?.logoURI}
              logo2={pool?.token1?.logoURI}
            />
          )}
          <div>
            <Paragraph>{pool?.symbol}</Paragraph>
          </div>
        </div>
      ),
      multiplier: (
        <div className='flex items-center'>
          {isLoading ? (
            <div className='h-5 w-12 animate-pulse rounded-md bg-primary-500/30' />
          ) : (
            <Paragraph>{(Number(pool.allocPoint || 0) / 100).toFixed(2)}x</Paragraph>
          )}
        </div>
      ),
      apr: (
        <div className='flex items-center'>
          {isLoading ? (
            <div className='h-5 w-14 animate-pulse rounded-md bg-primary-500/30' />
          ) : (
            <Paragraph>{calculateApr(pool, protocolTokenPrice)}%</Paragraph>
          )}
        </div>
      ),
      totalStakedUsdNum,
      totalStaked: (
        <div className='flex flex-col items-start'>
          {isLoading ? (
            <div className='space-y-1.5'>
              <div className='h-5 w-24 animate-pulse rounded-md bg-primary-500/30' />
              <div className='h-3.5 w-20 animate-pulse rounded-md bg-primary-500/20' />
            </div>
          ) : (
            <>
              <Paragraph>{formatAmount(totalStakedNum)} LPs</Paragraph>
              <Paragraph className='text-sm text-gray-500'>${formatAmount(totalStakedUsdNum)}</Paragraph>
            </>
          )}
        </div>
      ),
      myStake: (
        <div className='flex items-center'>
          {isLoading ? (
            <div className='h-8 w-16 animate-pulse rounded-md bg-primary-500/30' />
          ) : (
            <EmphasisButton data-action='add' onClick={() => onManage(pool)}>
              Add & Stake
            </EmphasisButton>
          )}
        </div>
      ),
    }
  })
}
