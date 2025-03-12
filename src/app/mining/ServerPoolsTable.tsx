import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

import IconGroup from '@/components/icongroup'
import ServerTable from '@/components/table/ServerTable'
import { Paragraph, TextHeading } from '@/components/typography'
import { formatAmount } from '@/lib/utils'

import { calculateApr } from './poolsUtils'
import { sortOptions } from './sortOptions'

// Function to sort data server-side
function sortServerData(data, currentSort) {
  if (!data || !currentSort) return data

  return [...data].sort((a, b) => {
    if (currentSort.value === 'totalStaked') {
      return currentSort.isDesc
        ? b._totalStakedUsdNum - a._totalStakedUsdNum
        : a._totalStakedUsdNum - b._totalStakedUsdNum
    }
    if (currentSort.value === 'multiplier') {
      return currentSort.isDesc ? b._allocPoint - a._allocPoint : a._allocPoint - b._allocPoint
    }
    if (currentSort.value === 'apr') {
      return currentSort.isDesc ? b._apr - a._apr : a._apr - b._apr
    }
    return 0
  })
}

export default function ServerPoolsTable({
  pools = [],
  currentSort = { label: 'Multiplier', value: 'multiplier', isDesc: true, width: 'lg:w-[15%]' },
  currentPage = 1,
  translations = {},
}) {
  // Update sortOptions to remove the Earnings column
  const updatedSortOptions = sortOptions.filter(option => option.value !== 'earnings')

  // Separate pools into regular and single side (YieldIQ)
  const singleSidePools = pools?.filter(pool => pool.type?.toLowerCase() === 'yieldiq') || []
  const regularPools = pools?.filter(pool => pool.type?.toLowerCase() !== 'yieldiq') || []

  // Function to format pools data with access to loading states
  function formatPoolsData(poolsData) {
    return poolsData.map((pool, index) => {
      // Calculate total staked values (only if data is available)
      const totalStakedBN = pool.totalStaked || 0
      const totalStakedNum = totalStakedBN ? Number(totalStakedBN.dividedBy?.(1e18).toString() || 0) : 0
      const totalStakedUsdNum = totalStakedBN
        ? Number(
            totalStakedBN
              .dividedBy?.(1e18)
              .times(pool.lpPrice || 0)
              .toString() || 0,
          )
        : 0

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
            {pool.allocPoint === null ? (
              <div className='h-6 w-12 animate-pulse rounded bg-neutral-800' />
            ) : (
              <Paragraph>{(Number(pool.allocPoint || 0) / 100).toFixed(2)}x</Paragraph>
            )}
          </div>
        ),
        apr: (
          <div className='flex items-center'>
            {pool.allocPoint === null ? (
              <div className='h-6 w-16 animate-pulse rounded bg-neutral-800' />
            ) : (
              <Paragraph>{calculateApr(pool, null)}%</Paragraph>
            )}
          </div>
        ),
        totalStakedUsdNum,
        totalStaked: (
          <div className='flex flex-col items-start'>
            {pool.totalStaked === null ? (
              <>
                <div className='mb-1 h-5 w-24 animate-pulse rounded bg-neutral-800' />
                <div className='h-4 w-20 animate-pulse rounded bg-neutral-800' />
              </>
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
            <Link href={`/mining/manage/${pool.id}`} className='inline-block'>
              <span className='just inline-flex h-9 items-center justify-center rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50'>
                Add & Stake
              </span>
            </Link>
          </div>
        ),
        // Add raw values for client-side sorting
        _totalStakedUsdNum: totalStakedUsdNum,
        _allocPoint: pool.allocPoint !== null ? Number(pool.allocPoint || 0) : 0,
        _apr: pool.allocPoint !== null ? parseFloat(calculateApr(pool, null) || '0') : 0,
      }
    })
  }

  // Format all pools for initial server render
  const formattedRegularPools = formatPoolsData(regularPools)
  const formattedSingleSidePools = formatPoolsData(singleSidePools)

  // Sort the data server-side based on currentSort
  const sortedRegularPools = sortServerData(formattedRegularPools, currentSort)
  const sortedSingleSidePools = sortServerData(formattedSingleSidePools, currentSort)

  return (
    <>
      <div>
        <ServerTable
          sortOptions={updatedSortOptions}
          data={sortedRegularPools}
          currentSort={currentSort}
          currentPage={currentPage}
          totalItems={regularPools.length}
          pageSize={10}
          translations={translations}
          useClientPagination
        />
      </div>

      {sortedSingleSidePools.length > 0 && (
        <div className='mt-8'>
          <TextHeading className='mb-4'>Single Side Staking</TextHeading>
          <ServerTable
            sortOptions={updatedSortOptions}
            data={sortedSingleSidePools}
            currentSort={currentSort}
            currentPage={currentPage}
            totalItems={singleSidePools.length}
            pageSize={10}
            translations={translations}
            useClientPagination
          />
        </div>
      )}
    </>
  )
}
