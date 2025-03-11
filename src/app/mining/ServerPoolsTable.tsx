import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

import IconGroup from '@/components/icongroup'
import ServerTable from '@/components/table/ServerTable'
import { Paragraph, TextHeading } from '@/components/typography'
import { formatAmount } from '@/lib/utils'

import { calculateApr, sortPools } from './poolsUtils'
import { sortOptions } from './sortOptions'

// Server-side version of formatPoolsData that doesn't include client-side handlers
function formatPoolsData(poolsData) {
  return poolsData.map((pool, index) => {
    // Calculate total staked values
    const totalStakedBN = pool.totalStaked || 0
    const totalStakedNum = Number(totalStakedBN.dividedBy?.(1e18).toString() || 0)
    const totalStakedUsdNum = Number(
      totalStakedBN
        .dividedBy?.(1e18)
        .times(pool.lpPrice || 0)
        .toString() || 0,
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
              priority={index < 3} // Prioritize first few visible tokens
              loading={index < 3 ? 'eager' : 'lazy'}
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
          <Paragraph>{(Number(pool.allocPoint || 0) / 100).toFixed(2)}x</Paragraph>
        </div>
      ),
      apr: (
        <div className='flex items-center'>
          <Paragraph>{calculateApr(pool, null)}%</Paragraph>
        </div>
      ),
      totalStakedUsdNum,
      totalStaked: (
        <div className='flex flex-col items-start'>
          <Paragraph>{formatAmount(totalStakedNum)} LPs</Paragraph>
          <Paragraph className='text-sm text-gray-500'>${formatAmount(totalStakedUsdNum)}</Paragraph>
        </div>
      ),
      myStake: (
        <div className='flex items-center'>
          <Link href={`/mining/manage/${pool.id}`} className='inline-block'>
            <span className='inline-flex h-9 items-center justify-center rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50'>
              Add & Stake
            </span>
          </Link>
        </div>
      ),
    }
  })
}

export default function ServerPoolsTable({
  pools = [],
  currentSort = { label: 'Multiplier', value: 'multiplier', isDesc: true, width: 'lg:w-[15%]' },
  currentPage = 1,
  translations = {},
}) {
  // Only process visible pools for initial render
  const pageSize = 10
  const startIndex = (currentPage - 1) * pageSize
  const visiblePools = pools.slice(startIndex, startIndex + pageSize)

  // Update sortOptions to remove the Earnings column
  const updatedSortOptions = sortOptions.filter(option => option.value !== 'earnings')

  // Separate pools into regular and single side (YieldIQ)
  const singleSidePools = visiblePools?.filter(pool => pool.type?.toLowerCase() === 'yieldiq') || []
  const regularPools = visiblePools?.filter(pool => pool.type?.toLowerCase() !== 'yieldiq') || []

  // Sort the pools based on current sort option
  const sortedRegularPools = sortPools(regularPools, currentSort, null)
  const sortedSingleSidePools = sortPools(singleSidePools, currentSort, null)

  // Format the data for display
  const formattedRegularPools = formatPoolsData(sortedRegularPools)
  const formattedSingleSidePools = formatPoolsData(sortedSingleSidePools)

  return (
    <>
      <div>
        <ServerTable
          sortOptions={updatedSortOptions}
          data={formattedRegularPools}
          currentSort={currentSort}
          currentPage={currentPage}
          translations={translations}
        />
      </div>

      {formattedSingleSidePools.length > 0 && (
        <div>
          <TextHeading className='mb-4'>Single Side Staking</TextHeading>
          <ServerTable
            sortOptions={updatedSortOptions}
            data={formattedSingleSidePools}
            currentSort={currentSort}
            currentPage={currentPage}
            translations={translations}
          />
        </div>
      )}
    </>
  )
}
