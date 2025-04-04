import React from 'react'

import AprDisplay from '@/components/apr'
import IconGroup from '@/components/icongroup'
import NextImage from '@/components/image/NextImage'
import ServerTable from '@/components/serverTable'
import { Paragraph, TextHeading } from '@/components/typography'
import { formatAmount } from '@/lib/utils'
import { Pair } from '@/state/pairs/types'

import { AddLiquidityButton } from './ActionButtons'

// Function to filter pairs by search text
function filterPairsBySearch(pairs: Pair[], searchText: string): Pair[] {
  if (!searchText) return pairs
  const lowerSearchText = searchText.toLowerCase()
  return pairs.filter(pair => {
    const symbol = pair.symbol?.toLowerCase() || ''
    const withSpace = symbol.replace('/', ' ')
    const withComma = symbol.replace('/', ',')

    return (
      symbol.includes(lowerSearchText) || withSpace.includes(lowerSearchText) || withComma.includes(lowerSearchText)
    )
  })
}

// Format pair data for display
function formatPairData(pair: Pair, idx: number, isLoading: boolean) {
  const totalLiquidity = pair.tvlUSD || 0
  const volume24h = pair.dayVolume || 0
  const feesGenerated = pair.dayFees || 0
  const apr = pair.apr || 0

  // Fixed unsafe optional chaining - added null check for subpools array
  const maxTotalApr =
    pair?.subpools && pair.subpools.length > 0
      ? Math.max(...pair.subpools.map(sub => Number(sub?.gauge?.apr) || 0))
      : Number(pair?.highApr) || 0

  return {
    id: `pair-${pair.symbol}-${idx}`,
    symbol: pair.symbol,
    totalLiquidity,
    volume24h,
    feesGenerated,
    aprValue: apr,
    highApr: pair.highApr,
    // Pre-formatted display components
    pool: (
      <div className='flex items-center gap-3'>
        {isLoading ? (
          <>
            <div className='h-7 w-7 animate-pulse rounded-full bg-neutral-800' />
            <div className='flex flex-col gap-1'>
              <div className='h-5 w-24 animate-pulse rounded bg-neutral-800' />
              <div className='h-4 w-16 animate-pulse rounded bg-neutral-800' />
            </div>
          </>
        ) : (
          <>
            <div className='min-w-[60px]'>
              <IconGroup
                className='-space-x-2'
                classNames={{
                  image: 'outline-2 w-7 h-7',
                }}
                logo1={pair?.token0?.logoURI}
                logo2={pair?.token1?.logoURI}
              />
            </div>
            <div className='flex flex-col gap-1'>
              <TextHeading>{pair?.symbol}</TextHeading>
              <Paragraph className='text-sm'>
                {pair?.manager} {pair?.type}
              </Paragraph>
            </div>
          </>
        )}
      </div>
    ),
    apr: (
      <div className='flex items-center'>
        {pair?.apr === undefined ? (
          <div className='h-6 w-16 animate-pulse rounded bg-neutral-800' />
        ) : (
          <>
            <AprDisplay
              apr={`${formatAmount(maxTotalApr, true)}%`}
              poolAddress={pair.address}
              withTooltip={pair?.subpools?.length > 0}
              boosted={pair?.subpools?.some(sub => (sub?.extraRewards || []).some(reward => !reward.isFinished))}
              tooltip={
                <div className='flex flex-col gap-1'>
                  {pair?.subpools?.map((sub, subIdx) => {
                    const subExtraRewardsApr = (sub?.extraRewards || [])
                      .filter(reward => !reward.isFinished)
                      .reduce((sum, reward) => sum + (Number(reward.apr) || 0), 0)

                    const subTotalApr = (Number(sub?.gauge?.apr) || 0) + subExtraRewardsApr

                    return (
                      <div className='flex justify-between gap-2' key={`pair-${subIdx}`}>
                        <div className='flex gap-1'>
                          <TextHeading className='text-xs'>{sub?.title}</TextHeading>
                        </div>
                        <Paragraph className='text-xs'>{formatAmount(subTotalApr)}%</Paragraph>
                      </div>
                    )
                  })}

                  {pair?.subpools?.flatMap(sub =>
                    (sub?.extraRewards || [])
                      .filter(reward => !reward.isFinished)
                      .map((reward, rewardIdx) => (
                        <div key={`extra-${rewardIdx}`} className='flex justify-between gap-2'>
                          <div className='flex items-center gap-1'>
                            <NextImage
                              src={reward.logoURI}
                              alt={reward.symbol}
                              width={14}
                              height={14}
                              className='rounded-full'
                            />
                            <span className='text-xs'>{reward.symbol}</span>
                          </div>
                          <span className='text-xs'>{formatAmount(reward.apr, true)}%</span>
                        </div>
                      )),
                  )}
                </div>
              }
            />
          </>
        )}
      </div>
    ),
    liquidity: (
      <div className='flex items-center'>
        {pair?.tvlUSD === undefined ? (
          <div className='h-6 w-20 animate-pulse rounded bg-neutral-800' />
        ) : (
          <Paragraph>${formatAmount(totalLiquidity)}</Paragraph>
        )}
      </div>
    ),
    volume: (
      <div className='flex items-center'>
        {pair?.dayVolume === undefined ? (
          <div className='h-6 w-20 animate-pulse rounded bg-neutral-800' />
        ) : (
          <Paragraph>${formatAmount(volume24h)}</Paragraph>
        )}
      </div>
    ),
    fees: (
      <div className='flex items-center'>
        {pair?.dayFees === undefined ? (
          <div className='h-6 w-20 animate-pulse rounded bg-neutral-800' />
        ) : (
          <Paragraph>${formatAmount(feesGenerated)}</Paragraph>
        )}
      </div>
    ),
    actions: (
      <div className='flex w-full items-center justify-end'>
        <AddLiquidityButton pair={pair} />
      </div>
    ),
  }
}

// Define sort options for the table
const sortOptions = [
  { value: 'pool', label: 'Pool', width: 'w-[25%]', mobileWidth: 'w-full' },
  { value: 'apr', label: 'APR', width: 'w-[15%]', mobileWidth: 'w-1/2' },
  { value: 'liquidity', label: 'TVL', width: 'w-[15%]', mobileWidth: 'w-1/2' },
  { value: 'volume', label: 'Volume (24h)', width: 'w-[15%]', mobileDropdown: true },
  { value: 'fees', label: 'Fees', width: 'w-[15%]', mobileDropdown: true },
  { value: 'actions', label: '', width: 'w-[15%]', mobileWidth: 'w-full' },
]

interface PoolsTableProps {
  pairs: Pair[]
  searchText?: string
  pageSize?: number
  currentPage?: number
  currentSort?: string
  isDescSort?: boolean
  currentTab?: string
  isLoading?: boolean
}

export default function PoolsTable({
  pairs = [],
  searchText = '',
  pageSize = 10,
  currentPage = 1,
  currentSort = 'liquidity',
  isDescSort = true,
  currentTab,
  isLoading = false,
}: PoolsTableProps) {
  // Filter, format, and sort pairs
  const searchFilteredPairs = filterPairsBySearch(pairs, searchText)
  const formattedPairs = searchFilteredPairs.map(pair => formatPairData(pair, 0, isLoading))

  // Sort the pairs
  const sortedPairs = [...formattedPairs].sort((a, b) => {
    if (currentSort === 'liquidity') {
      return isDescSort ? b.totalLiquidity - a.totalLiquidity : a.totalLiquidity - b.totalLiquidity
    }
    if (currentSort === 'volume') {
      return isDescSort ? b.volume24h - a.volume24h : a.volume24h - b.volume24h
    }
    if (currentSort === 'fees') {
      return isDescSort ? b.feesGenerated - a.feesGenerated : a.feesGenerated - b.feesGenerated
    }
    if (currentSort === 'apr') {
      return isDescSort ? Number(b.highApr) - Number(a.highApr) : Number(a.highApr) - Number(b.highApr)
    }
    if (currentSort === 'pool') {
      return isDescSort ? b.symbol?.localeCompare(a.symbol || '') : a.symbol?.localeCompare(b.symbol || '')
    }
    return 0
  })

  // Pagination
  const totalItems = sortedPairs.length
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize))
  const validPage = Math.min(Math.max(1, currentPage), totalPages)
  const paginatedPairs = sortedPairs.slice((validPage - 1) * pageSize, validPage * pageSize)

  // Prepare sort options for table
  const tableSortOptions = sortOptions.map(option => ({
    value: option.value,
    label: option.label,
    width: option.width,
    mobileWidth: option.mobileWidth,
    disabled: option.value === 'actions',
    justify: option.value === 'actions' ? 'justify-end' : 'justify-start',
    minWidth: option.value === 'pool' ? 'min-w-[200px]' : '',
    mobileDropdown: option.mobileDropdown,
  }))

  return (
    <div className='pools-table-container'>
      <ServerTable
        sortOptions={tableSortOptions}
        data={paginatedPairs}
        currentSort={currentSort}
        isDescSort={isDescSort}
        currentPage={validPage}
        totalPages={totalPages}
        pageSize={pageSize}
        totalItems={totalItems}
        currentTab={currentTab}
      />
    </div>
  )
}
