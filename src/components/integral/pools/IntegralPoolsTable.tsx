'use client'

import { useRouter } from 'next/navigation'
import React, { useMemo } from 'react'

import CircleImage from '@/components/image/CircleImage'
import ServerTable from '@/components/serverTable'
import { SortOption } from '@/components/table/SortOption'
import { formatAmount } from '@/lib/utils'
import { IntegralPoolListItem } from '@/state/integral/types'

interface IntegralPoolsTableProps {
  pools: IntegralPoolListItem[]
  currentSort: string
  isDescSort: boolean
  currentPage?: number
  pageSize?: number
  loading?: boolean
}

// Format pool pair for display
function PoolPairCell({ pool }: { pool: IntegralPoolListItem }) {
  return (
    <div className='flex items-center gap-3'>
      <div className='flex'>
        <CircleImage
          src={pool.pair.token0.logoURI || '/images/unknown-token.png'}
          alt={pool.pair.token0.symbol}
          width={24}
          height={24}
        />
        <CircleImage
          src={pool.pair.token1.logoURI || '/images/unknown-token.png'}
          alt={pool.pair.token1.symbol}
          width={24}
          height={24}
          className='-ml-1'
        />
      </div>
      <div className='flex items-center gap-2'>
        <span className='font-medium'>
          {pool.pair.token0.symbol}/{pool.pair.token1.symbol}
        </span>
        <span className='rounded bg-neutral-800 px-1.5 py-0.5 text-xs text-neutral-400'>{pool.fee}%</span>
        {pool.hasActiveFarming && (
          <span className='rounded bg-green-900/50 px-1.5 py-0.5 text-xs text-green-400'>FARM</span>
        )}
      </div>
    </div>
  )
}

// Format TVL cell
function TVLCell({ value }: { value: number }) {
  return <span className='font-medium'>${formatAmount(value, true, 2)}</span>
}

// Format Volume cell
function VolumeCell({ value }: { value: number }) {
  return <span>${formatAmount(value, true, 2)}</span>
}

// Format Fees cell
function FeesCell({ value }: { value: number }) {
  return <span>${formatAmount(value, true, 2)}</span>
}

// Format APR cell with tooltip
function APRCell({ pool }: { pool: IntegralPoolListItem }) {
  return (
    <div className='group relative'>
      <span className='font-medium text-green-400'>{formatAmount(pool.avgApr, false, 2)}%</span>
      {/* Tooltip on hover */}
      <div className='absolute right-0 top-full z-10 mt-1 hidden min-w-[200px] rounded-lg bg-neutral-900 p-2 text-xs shadow-lg group-hover:block'>
        <div className='space-y-1'>
          <div className='flex justify-between'>
            <span className='text-neutral-400'>Pool APR:</span>
            <span>{formatAmount(pool.poolAvgApr, false, 2)}%</span>
          </div>
          {pool.farmApr && (
            <div className='flex justify-between'>
              <span className='text-neutral-400'>Farm APR:</span>
              <span>{formatAmount(pool.farmApr, false, 2)}%</span>
            </div>
          )}
          <div className='flex justify-between border-t border-neutral-800 pt-1'>
            <span className='text-neutral-400'>Max APR:</span>
            <span>{formatAmount(pool.poolMaxApr, false, 2)}%</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function IntegralPoolsTable({
  pools,
  currentSort,
  isDescSort,
  currentPage = 1,
  pageSize = 20,
  loading = false,
}: IntegralPoolsTableProps) {
  const router = useRouter()

  // Define sort options for the table
  const sortOptions: SortOption[] = [
    {
      label: 'Pool',
      value: 'pair',
      width: 'lg:w-[30%]',
      hiddenMobile: false,
    },
    {
      label: 'TVL',
      value: 'tvlUSD',
      width: 'lg:w-[15%]',
      hiddenMobile: false,
    },
    {
      label: 'Volume 24H',
      value: 'volume24USD',
      width: 'lg:w-[15%]',
      hiddenMobile: true,
    },
    {
      label: 'Fees 24H',
      value: 'fees24USD',
      width: 'lg:w-[15%]',
      hiddenMobile: true,
    },
    {
      label: 'APR',
      value: 'avgApr',
      width: 'lg:w-[15%]',
      hiddenMobile: false,
    },
    {
      label: '',
      value: 'action',
      width: 'lg:w-[10%]',
      hiddenMobile: false,
    },
  ]

  // Format data for ServerTable
  const formattedData = useMemo(
    () =>
      pools.map(pool => ({
        id: pool.id,
        pair: <PoolPairCell pool={pool} />,
        tvlUSD: <TVLCell value={pool.tvlUSD} />,
        volume24USD: <VolumeCell value={pool.volume24USD} />,
        fees24USD: <FeesCell value={pool.fees24USD} />,
        avgApr: <APRCell pool={pool} />,
        action: (
          <button
            type='button'
            onClick={e => {
              e.stopPropagation()
              router.push(`/integral/pool/${pool.id}`)
            }}
            className='rounded-lg bg-primary-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-primary-700'
          >
            View
          </button>
        ),
        // Add raw values for sorting
        _tvlUSD: pool.tvlUSD,
        _volume24USD: pool.volume24USD,
        _fees24USD: pool.fees24USD,
        _avgApr: pool.avgApr,
      })),
    [pools, router],
  )

  // Handle empty state
  if (!loading && pools.length === 0) {
    return (
      <div className='flex h-64 items-center justify-center rounded-xl bg-neutral-900/50'>
        <div className='text-center'>
          <p className='text-lg font-medium text-neutral-400'>No pools found</p>
          <p className='mt-1 text-sm text-neutral-500'>Try adjusting your filters or search criteria</p>
        </div>
      </div>
    )
  }

  return (
    <div className='w-full'>
      <ServerTable
        className='w-full'
        sortOptions={sortOptions}
        data={formattedData}
        currentSort={currentSort}
        isDescSort={isDescSort}
        currentPage={currentPage}
        pageSize={pageSize}
        totalItems={formattedData.length}
        notAction={false}
        hidePagination={formattedData.length <= pageSize}
        tableBasic={false}
        initialLoadingRows={loading ? 10 : 0}
      />
    </div>
  )
}
