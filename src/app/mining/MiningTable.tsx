import Image from 'next/image'
import React from 'react'

import AprDisplay from '@/components/apr'
import IconGroup from '@/components/icongroup'
import ServerTable from '@/components/serverTable'
import { Paragraph, TextHeading } from '@/components/typography'
import usePrices from '@/hooks/usePrices'
import { formatAmount } from '@/lib/utils'
import { Manager } from '@/state/pools'
import { PreMiningPool } from '@/state/preMining/types'

import { AddStakeButton } from './ActionButtons'
import { calculateApr } from './poolsUtils'
import { sortOptions } from './sortOptions'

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

// Format pool data for display
function formatPoolData(pool: PreMiningPool, index: number, protocolTokenPrice: number) {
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

  const allocPoint = pool.allocPoint !== null ? Number(pool.allocPoint || 0) : 0
  const aprValue = pool.allocPoint !== null ? parseFloat(calculateApr(pool, protocolTokenPrice) || '0') : 0
  const aprDisplayValue = isNaN(aprValue) ? '0' : aprValue.toString()
  const aprSortValue = isNaN(aprValue) ? 0 : aprValue // Use this for sorting
  const isSingleSide = pool.manager === Manager.ICHI

  return {
    id: `pool-${pool.symbol}-${index}`,
    symbol: pool.symbol,
    totalStakedUsd: totalStakedUsdNum,
    totalStakedNum,
    multiplierValue: allocPoint,
    aprValue: aprSortValue,
    isSingleSide,

    // Pre-formatted display components
    pool: (
      <div className='flex items-center gap-2 md:gap-3'>
        <div className='min-w-[40px] md:min-w-[60px]'>
          {isSingleSide ? (
            <Image
              src={pool.depositToken === pool.token0?.symbol ? pool.token0?.logoURI : pool.token1?.logoURI}
              alt='token'
              width={28}
              height={28}
              className='h-6 w-6 self-end rounded-full md:h-7 md:w-7'
              priority={index < 3}
            />
          ) : (
            <IconGroup
              className='-space-x-2'
              classNames={{
                image: 'outline-2 w-6 h-6 md:w-7 md:h-7',
              }}
              logo1={pool?.token0?.logoURI}
              logo2={pool?.token1?.logoURI}
            />
          )}
        </div>
        <div className='flex flex-col gap-0.5 md:gap-1'>
          <TextHeading className='text-sm md:text-base'>{pool?.symbol}</TextHeading>
          <Paragraph className='text-xs md:text-sm'>
            {pool?.manager} {pool?.type} - {pool?.variantName}
          </Paragraph>
        </div>
      </div>
    ),
    multiplier: (
      <div className='flex items-center'>
        {pool?.allocPoint === undefined || pool?.allocPoint === null ? (
          <div className='h-6 w-12 animate-pulse rounded bg-neutral-800' />
        ) : (
          <Paragraph className='text-sm md:text-base'>{(allocPoint / 100).toFixed(2)}x</Paragraph>
        )}
      </div>
    ),
    apr: (
      <div className='flex items-center'>
        {pool?.allocPoint === undefined || pool?.allocPoint === null ? (
          <div className='h-6 w-16 animate-pulse rounded bg-neutral-800' />
        ) : (
          <AprDisplay apr={`${aprDisplayValue}%`} />
        )}
      </div>
    ),
    totalStaked: (
      <div className='flex flex-col items-start'>
        {pool?.totalStaked === undefined || pool?.totalStaked === null ? (
          <>
            <div className='mb-1 h-5 w-24 animate-pulse rounded bg-neutral-800' />
            <div className='h-4 w-20 animate-pulse rounded bg-neutral-800' />
          </>
        ) : (
          <>
            <Paragraph className='text-xs md:text-base'>{formatAmount(totalStakedNum)} LPs</Paragraph>
            <Paragraph className='text-xs text-gray-500 md:text-sm'>${formatAmount(totalStakedUsdNum)}</Paragraph>
          </>
        )}
      </div>
    ),
    myStake: (
      <div className='flex w-full items-center justify-start'>
        <AddStakeButton pool={pool} />
      </div>
    ),
  }
}

export default function ServerPoolsTable({
  pools = [],
  searchText = '',
  pageSize = 20,
  currentPage = 1,
  currentSort = 'multiplier',
  isDescSort = true,
  currentTab,
}) {
  const prices = usePrices()

  // Filter, format, and sort pools
  const searchFilteredPools = filterPoolsBySearch(pools, searchText)
  const formattedPools = searchFilteredPools.map((pool, index) => formatPoolData(pool, index, prices.PROJECT_TOKEN))

  // Sort the pools
  const sortedPools = [...formattedPools].sort((a, b) => {
    if (currentSort === 'totalStaked') {
      return isDescSort ? b.totalStakedUsd - a.totalStakedUsd : a.totalStakedUsd - b.totalStakedUsd
    }
    if (currentSort === 'multiplier') {
      return isDescSort ? b.multiplierValue - a.multiplierValue : a.multiplierValue - b.multiplierValue
    }
    if (currentSort === 'apr') {
      return isDescSort ? b.aprValue - a.aprValue : a.aprValue - b.aprValue
    }
    if (currentSort === 'pool') {
      return isDescSort ? b.symbol?.localeCompare(a.symbol || '') : a.symbol?.localeCompare(b.symbol || '')
    }
    return 0
  })

  // Pagination
  const totalItems = sortedPools.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const validPage = Math.min(Math.max(1, currentPage), totalPages)
  const paginatedPools = sortedPools.slice((validPage - 1) * pageSize, validPage * pageSize)

  // Prepare sort options
  const tableSortOptions = sortOptions.map(option => ({
    ...option,
    disabled: option.value === 'myStake',
    justify: option.value === 'myStake' ? 'justify-end' : 'justify-start',
    minWidth: option.value === 'pool' ? 'min-w-[200px]' : '',
  }))

  return (
    <div className='pools-table-container'>
      <ServerTable
        sortOptions={tableSortOptions}
        data={paginatedPools}
        currentSort={currentSort}
        isDescSort={isDescSort}
        currentPage={validPage}
        totalPages={totalPages}
        pageSize={pageSize}
        totalItems={totalItems}
        currentTab={currentTab}
        initialLoadingRows={4}
      />
    </div>
  )
}
