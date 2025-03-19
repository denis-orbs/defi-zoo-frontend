import Image from 'next/image'
import React from 'react'

import IconGroup from '@/components/icongroup'
import ServerTable from '@/components/table/ServerTable'
import { Paragraph, TextHeading } from '@/components/typography'
import { formatAmount } from '@/lib/utils'
import { Manager } from '@/state/pools'

import { AddStakeButton } from './ActionButtons'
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

// Function to filter pools by search text
function filterPoolsBySearch(pools, searchText) {
  if (!searchText) return pools

  const lowerSearchText = searchText.toLowerCase()
  return pools.filter(pool => {
    const symbol = pool.symbol?.toLowerCase() || ''
    const withSpace = symbol.replace('/', ' ')
    const withComma = symbol.replace('/', ',')

    return (
      symbol.includes(lowerSearchText) || withSpace.includes(lowerSearchText) || withComma.includes(lowerSearchText)
    )
  })
}

export default function ServerPoolsTable({
  pools = [],
  currentSort = { label: 'Multiplier', value: 'multiplier', isDesc: true, width: 'lg:w-[15%]' },
  currentPage = 1,
  translations = {},
  searchText = '', // Add searchText prop with default empty string
}) {
  // Update sortOptions to remove the Earnings column
  const updatedSortOptions = sortOptions.filter(option => option.value !== 'earnings')

  // Filter pools by search text first
  const searchFilteredPools = filterPoolsBySearch(pools, searchText)

  // Separate pools into regular and single side (YieldIQ)
  const singleSidePools = searchFilteredPools?.filter(pool => pool.manager === Manager.ICHI) || []
  const regularPools = searchFilteredPools?.filter(pool => pool.manager !== Manager.ICHI) || []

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
            {pool.manager === Manager.ICHI ? (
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
            <AddStakeButton pool={pool} />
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
