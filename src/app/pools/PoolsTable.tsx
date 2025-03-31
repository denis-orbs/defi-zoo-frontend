import React from 'react'

import AprDisplay from '@/components/apr'
import IconGroup from '@/components/icongroup'
import ServerTable from '@/components/serverTable'
import { Paragraph, TextHeading } from '@/components/typography'
import { formatAmount } from '@/lib/utils'
import { Pair } from '@/state/pairs/types'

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
function formatPairData(pair: Pair, index: number) {
  const totalLiquidity = pair.tvlUSD || 0
  const volume24h = pair.dayVolume || 0
  const feesGenerated = pair.dayFees || 0
  const apr = pair.apr || 0

  return {
    id: `pair-${pair.symbol}-${index}`,
    symbol: pair.symbol,
    totalLiquidity,
    volume24h,
    feesGenerated,
    aprValue: apr,

    // Pre-formatted display components
    pool: (
      <div className='flex items-center gap-3'>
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
    apr: (
      <div className='flex items-center'>
        {pair?.apr === undefined ? (
          <div className='h-6 w-16 animate-pulse rounded bg-neutral-800' />
        ) : (
          <AprDisplay apr={`${pair.apr}%`} />
        )}
      </div>
    ),
    actions: (
      <div className='flex items-center justify-end'>
        <button
          type='button'
          className='rounded-lg bg-primary-500 px-4 py-2 font-medium text-white hover:bg-primary-600'
        >
          Add Liquidity
        </button>
      </div>
    ),
  }
}

// Define sort options for the table
const sortOptions = [
  { value: 'pool', label: 'Pool', width: 'w-[25%]' },
  { value: 'liquidity', label: 'Liquidity', width: 'w-[15%]' },
  { value: 'volume', label: 'Volume 24H', width: 'w-[15%]' },
  { value: 'fees', label: 'Fees', width: 'w-[15%]' },
  { value: 'apr', label: 'APR', width: 'w-[15%]' },
  { value: 'actions', label: '', width: 'w-[15%]' },
]

interface PoolsTableProps {
  pairs: Pair[]
  searchText?: string
  pageSize?: number
  currentPage?: number
  currentSort?: string
  isDescSort?: boolean
  currentTab?: string
}

export default function PoolsTable({
  pairs = [],
  searchText = '',
  pageSize = 10,
  currentPage = 1,
  currentSort = 'liquidity',
  isDescSort = true,
  currentTab,
}: PoolsTableProps) {
  // Filter, format, and sort pairs
  const searchFilteredPairs = filterPairsBySearch(pairs, searchText)
  const formattedPairs = searchFilteredPairs.map(formatPairData)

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
    // if (currentSort === 'apr') {
    //   return isDescSort ? b.apr - a.apr : a.apr - b.apr
    // }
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
    disabled: option.value === 'actions',
    justify: option.value === 'actions' ? 'justify-end' : 'justify-start',
    minWidth: option.value === 'pool' ? 'min-w-[200px]' : '',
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
