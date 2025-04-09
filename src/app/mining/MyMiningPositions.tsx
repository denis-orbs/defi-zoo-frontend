import BigNumber from 'bignumber.js'
import Image from 'next/image'
import React from 'react'

import AprDisplay from '@/components/apr'
import IconGroup from '@/components/icongroup'
import ServerTable from '@/components/serverTable'
import CustomTooltip from '@/components/tooltip'
import { Paragraph, TextHeading } from '@/components/typography'
import { formatAmount } from '@/lib/utils'
import { Manager } from '@/state/pools'
import { PreMiningPool } from '@/state/preMining/types'
import { InfoIcon } from '@/svgs'

import { AddStakeButton, UnstakeButton } from './ActionButtons'
import { calculateApr } from './poolsUtils'
import { miningPositionsSortOptions } from './sortOptions'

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
function formatPositionData(pool: PreMiningPool, index: number) {
  const totalStakedBN = pool.account?.stakedBalance || new BigNumber(0)
  const totalStakedNum = Number(totalStakedBN.dividedBy(1e18).toString())
  const totalStakedUsdNum = Number(
    totalStakedBN
      .dividedBy(1e18)
      .times(pool.lpPrice || 0)
      .toString(),
  )

  const earnedAmount = pool.account?.earnings || new BigNumber(0)
  const earnedNum = Number(earnedAmount.dividedBy(1e18).toString())
  const earnedUsdNum = earnedNum * (pool.rewardToken?.price || 0)

  // Match APR calculation with ServerPoolsTable
  const allocPoint = pool.allocPoint !== null ? Number(pool.allocPoint || 0) : 0
  // Ensure we always get a number for APR
  let aprValue = 0
  if (pool.allocPoint !== null) {
    const calculatedApr = calculateApr(pool, pool.rewardToken.price)
    aprValue = parseFloat(calculatedApr || '0')
  }

  return {
    id: `position-${pool.symbol}-${index}`,
    symbol: pool.symbol,
    aprValue,
    valueUsd: totalStakedUsdNum,
    valueNum: totalStakedNum,
    rewardsUsd: earnedUsdNum,
    rewardsNum: earnedNum,
    multiplierValue: allocPoint,

    // Pre-formatted display components
    position: (
      <div className='flex items-center gap-3'>
        <div className='min-w-[60px]'>
          {pool.manager === Manager.ICHI ? (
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
        </div>
        <div className='flex flex-col gap-1'>
          <TextHeading>{pool?.symbol}</TextHeading>
          <Paragraph className='text-sm'>
            {pool?.manager} {pool?.type} - {pool?.variantName}
          </Paragraph>
        </div>
      </div>
    ),
    apr: (
      <div className='flex items-center gap-1'>
        {pool.allocPoint === null ? (
          <div className='h-6 w-16 animate-pulse rounded bg-neutral-800' />
        ) : (
          <AprDisplay apr={`${aprValue}%`} />
        )}
      </div>
    ),
    value: (
      <div className='flex items-center gap-1'>
        <Paragraph>${formatAmount(totalStakedUsdNum)}</Paragraph>
        <InfoIcon className='size-4 stroke-neutral-400' data-tooltip-id={`value-${pool.pid}`} />
        <CustomTooltip id={`value-${pool.pid}`}>
          <div className='flex flex-col gap-1'>
            <div className='flex items-start justify-between gap-2'>
              <span>{formatAmount(totalStakedNum)}</span>
              <Paragraph>LP Tokens</Paragraph>
            </div>
          </div>
        </CustomTooltip>
      </div>
    ),
    rewards: (
      <div className='flex items-center gap-1'>
        <Paragraph>${formatAmount(earnedUsdNum)}</Paragraph>
        <InfoIcon className='size-4 stroke-neutral-400' data-tooltip-id={`rewards-${pool.pid}`} />
        <CustomTooltip id={`rewards-${pool.pid}`}>
          <div className='flex flex-col gap-1'>
            <div className='flex items-start justify-between gap-2'>
              <div className='flex items-start justify-start gap-2'>
                <Image
                  className='size-4 rounded-full'
                  src={pool.rewardToken?.logoURI}
                  alt={pool.rewardToken?.eSymbol}
                  width={16}
                  height={16}
                />
                <span>{formatAmount(earnedNum)}</span>
              </div>
              <Paragraph>{pool.rewardToken?.eSymbol || pool.rewardToken?.symbol}</Paragraph>
            </div>
          </div>
        </CustomTooltip>
      </div>
    ),
    actions: (
      <div className='flex w-full items-center gap-2'>
        <AddStakeButton pool={pool} />
        <UnstakeButton pool={pool} />
      </div>
    ),
  }
}

export default function MyMiningPositionsTable({
  pools = [],
  searchText = '',
  pageSize = 10,
  isInactive = false,
  currentPage = 1,
  currentSort = 'value',
  isDescSort = true,
  currentTab,
}) {
  // Filter pools to only show those with staked positions
  const stakedPools = pools.filter(pool => pool.account?.stakedBalance && pool.account.stakedBalance.gt(0))

  // Apply search filter
  const filteredPools = filterPoolsBySearch(stakedPools, searchText)

  // Format position data
  const formattedPositions = filteredPools.map(formatPositionData)

  // Sort the positions - no need for NaN handling since we prevent NaN values
  const sortedPositions = [...formattedPositions].sort((a, b) => {
    if (currentSort === 'value') {
      return isDescSort ? b.valueUsd - a.valueUsd : a.valueUsd - b.valueUsd
    }
    if (currentSort === 'apr') {
      return isDescSort ? b.aprValue - a.aprValue : a.aprValue - b.aprValue
    }
    if (currentSort === 'rewards') {
      return isDescSort ? b.rewardsUsd - a.rewardsUsd : a.rewardsUsd - b.rewardsUsd
    }
    if (currentSort === 'position') {
      return isDescSort ? b.symbol?.localeCompare(a.symbol || '') : a.symbol?.localeCompare(b.symbol || '')
    }
    return 0
  })

  // Pagination
  const totalItems = sortedPositions.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const validPage = Math.min(Math.max(1, currentPage), totalPages)
  const paginatedPositions = sortedPositions.slice((validPage - 1) * pageSize, validPage * pageSize)

  // Prepare sort options for the table
  const tableSortOptions = miningPositionsSortOptions.map(option => ({
    value: option.value,
    label: option.label,
    width: option.width,
    disabled: option.disabled || false,
    justify: option.value === 'actions' ? 'justify-end' : 'justify-start',
    minWidth: option.value === 'position' ? 'min-w-[200px]' : '',
  }))

  // Show a message if no positions are found
  if (!filteredPools || filteredPools.length === 0) {
    // If we have staked pools but none match the search
    if (stakedPools.length > 0 && searchText) {
      return (
        <div className='flex flex-col items-center justify-center rounded-lg border border-neutral-800 bg-neutral-900 p-8 text-center'>
          <TextHeading className='mb-2 text-xl'>No Matching Positions</TextHeading>
          <Paragraph className='max-w-md text-neutral-400'>
            No positions match your search. Try a different search term.
          </Paragraph>
        </div>
      )
    }

    // Default no positions message
    return (
      <div className='flex flex-col items-center justify-center rounded-lg border border-neutral-800 bg-neutral-900 p-8 text-center'>
        <TextHeading className='mb-2 text-xl'>
          {isInactive ? 'No Inactive Positions' : 'No Active Positions'}
        </TextHeading>
        <Paragraph className='max-w-md text-neutral-400'>
          {isInactive
            ? "You don't have any inactive staked positions."
            : "You don't have any active staked positions. Stake your LP tokens to earn mining rewards."}
        </Paragraph>
      </div>
    )
  }

  return (
    <div className='my-positions-table-container'>
      <ServerTable
        sortOptions={tableSortOptions}
        data={paginatedPositions}
        currentSort={currentSort}
        isDescSort={isDescSort}
        currentPage={validPage}
        totalPages={totalPages}
        pageSize={pageSize}
        totalItems={totalItems}
        currentTab={currentTab}
        initialLoadingRows={0}
      />
    </div>
  )
}
