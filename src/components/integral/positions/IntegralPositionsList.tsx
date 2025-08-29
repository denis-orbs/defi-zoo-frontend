'use client'

import React, { useMemo, useState } from 'react'

import CircleImage from '@/components/image/CircleImage'
import ServerTable from '@/components/serverTable'
import { SortOption } from '@/components/table/SortOption'
import { cn, formatAmount } from '@/lib/utils'
import { FormattedIntegralPosition } from '@/state/integral/types'

interface IntegralPositionsListProps {
  positions: FormattedIntegralPosition[]
  selectedPositionId?: string | null
  // eslint-disable-next-line react/no-unused-prop-types
  onPositionSelect?: (positionId: string) => void
  loading?: boolean
}

// Format position pair for display
function PositionPairCell({ position }: { position: FormattedIntegralPosition }) {
  return (
    <div className='flex items-center gap-3'>
      <div className='flex'>
        <CircleImage
          src={position.pool.token0.logoURI || '/images/unknown-token.png'}
          alt={position.pool.token0.symbol}
          width={20}
          height={20}
        />
        <CircleImage
          src={position.pool.token1.logoURI || '/images/unknown-token.png'}
          alt={position.pool.token1.symbol}
          width={20}
          height={20}
          className='-ml-1'
        />
      </div>
      <div className='flex items-center gap-2'>
        <span className='text-sm'>
          {position.pool.token0.symbol}/{position.pool.token1.symbol}
        </span>
        <span className='rounded bg-neutral-800 px-1 py-0.5 text-xs text-neutral-400'>#{position.id}</span>
      </div>
    </div>
  )
}

// Format status cell
function StatusCell({ inRange }: { inRange: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex rounded-full px-2 py-1 text-xs font-medium',
        inRange ? 'bg-green-900/50 text-green-400' : 'bg-red-900/50 text-red-400',
      )}
    >
      {inRange ? 'In Range' : 'Out of Range'}
    </span>
  )
}

// Format liquidity cell
function LiquidityCell({ value }: { value: number }) {
  return <span className='font-medium'>${formatAmount(value, true, 2)}</span>
}

// Format fees cell
function FeesCell({ position }: { position: FormattedIntegralPosition }) {
  if (!position.fees || !position.fees.feesUSD || position.fees.feesUSD.length === 0) {
    return <span>$0</span>
  }
  const fees0USD = position.fees.feesUSD[0]
  const fees1USD = position.fees.feesUSD[1]

  return <span>${formatAmount(fees0USD + fees1USD, false, 2)}</span>
}

// Format APR cell
function APRCell({ value }: { value: number }) {
  return <span className='font-medium text-green-400'>{formatAmount(value, false, 2)}%</span>
}

export default function IntegralPositionsList({
  positions,
  selectedPositionId,
  onPositionSelect,
  loading = false,
}: IntegralPositionsListProps) {
  const [liquidityFilter, setLiquidityFilter] = useState<'all' | 'open' | 'closed'>('open')

  const filteredPositions = useMemo(() => {
    switch (liquidityFilter) {
      case 'open':
        return positions.filter(position => position.liquidityUSD > 0)
      case 'closed':
        return positions.filter(position => position.liquidityUSD <= 0)
      case 'all':
      default:
        return positions
    }
  }, [positions, liquidityFilter])

  // Define sort options for the table
  const sortOptions: SortOption[] = [
    {
      label: 'Position',
      value: 'pair',
      width: 'lg:w-[25%]',
      hiddenMobile: false,
    },
    {
      label: 'Status',
      value: 'inRange',
      width: 'lg:w-[20%]',
      hiddenMobile: true,
    },
    {
      label: 'Liquidity',
      value: 'liquidityUSD',
      width: 'lg:w-[20%]',
      hiddenMobile: false,
    },
    {
      label: 'Uncollected Fees',
      value: 'feesUSD',
      width: 'lg:w-[20%]',
      hiddenMobile: true,
    },
    {
      label: 'APR',
      value: 'apr',
      width: 'lg:w-[15%]',
      hiddenMobile: false,
    },
  ]

  // Format data for ServerTable
  const formattedData = useMemo(
    () =>
      filteredPositions.map(position => ({
        id: position.id,
        pair: <PositionPairCell position={position} />,
        inRange: <StatusCell inRange={position.inRange} />,
        liquidityUSD: <LiquidityCell value={position.liquidityUSD} />,
        feesUSD: <FeesCell position={position} />,
        apr: <APRCell value={position.apr} />,
        // Add raw values for sorting
        _liquidityUSD: position.liquidityUSD,
        _feesUSD: position.feesUSD,
        _apr: position.apr,
        _inRange: position.inRange ? 1 : 0,
      })),
    [filteredPositions],
  )

  // Handle empty state
  if (!loading && filteredPositions.length === 0) {
    return (
      <div className='flex h-48 items-center justify-center rounded-xl bg-neutral-900/50'>
        <div className='text-center'>
          <p className='text-lg font-medium text-neutral-400'>No positions</p>
          <p className='mt-1 text-sm text-neutral-500'>
            {liquidityFilter === 'open'
              ? 'No open positions found'
              : liquidityFilter === 'closed'
                ? 'No closed positions found'
                : 'Add liquidity to create your first position'}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className='w-full'>
      <div className='mb-3 flex items-center justify-between'>
        <h3 className='text-lg font-medium'>My Positions</h3>
        <div className='flex items-center gap-4'>
          <div className='flex items-center gap-2'>
            <span className='text-sm text-neutral-400'>Filter:</span>
            <div className='flex rounded-lg bg-neutral-800 p-1'>
              {[
                { value: 'all', label: 'All' },
                { value: 'open', label: 'Open' },
                { value: 'closed', label: 'Closed' },
              ].map(option => (
                <button
                  type='button'
                  key={option.value}
                  onClick={() => setLiquidityFilter(option.value as 'all' | 'open' | 'closed')}
                  className={cn(
                    'rounded-md px-3 py-1 text-xs font-medium transition-colors',
                    liquidityFilter === option.value
                      ? 'bg-primary-600 text-white'
                      : 'text-neutral-400 hover:bg-neutral-700 hover:text-neutral-200',
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
          <span className='text-sm text-neutral-400'>
            {filteredPositions.length} position{filteredPositions.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      <ServerTable
        className='w-full'
        sortOptions={sortOptions}
        data={formattedData}
        currentSort='liquidityUSD'
        isDescSort
        notAction
        hidePagination
        tableBasic={false}
        initialLoadingRows={loading ? 3 : 0}
        hightLightById={selectedPositionId || undefined}
        bgHightLight='bg-primary-600/10'
        onRowClick={onPositionSelect ? rowData => onPositionSelect(rowData.id) : undefined}
      />
    </div>
  )
}
