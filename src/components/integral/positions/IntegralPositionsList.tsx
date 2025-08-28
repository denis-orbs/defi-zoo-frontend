'use client'

import React, { useMemo } from 'react'

import CircleImage from '@/components/image/CircleImage'
import ServerTable from '@/components/serverTable'
import { SortOption } from '@/components/table/SortOption'
import { cn, formatAmount } from '@/lib/utils'
import { FormattedIntegralPosition, IntegralPool } from '@/state/integral/types'

interface IntegralPositionsListProps {
  positions: FormattedIntegralPosition[]
  selectedPositionId?: string | null
  // eslint-disable-next-line react/no-unused-prop-types
  onPositionSelect?: (positionId: string) => void
  loading?: boolean
  positionsFees?: any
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
function FeesCell({ positionsFees, index, pool }: { positionsFees: any; index: number; pool: IntegralPool }) {
  if (!positionsFees || !pool) return <span>$0</span>
  const findPositionFee = positionsFees.find((fee: any) => fee.tokenId === index) || { feesUSD: [0, 0] }
  const fees0USD = findPositionFee.feesUSD[0]
  const fees1USD = findPositionFee.feesUSD[1]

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
  positionsFees,
}: IntegralPositionsListProps) {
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
      positions.map(position => ({
        id: position.id,
        pair: <PositionPairCell position={position} />,
        inRange: <StatusCell inRange={position.inRange} />,
        liquidityUSD: <LiquidityCell value={position.liquidityUSD} />,
        feesUSD: <FeesCell positionsFees={positionsFees} index={Number(position.id)} pool={position.pool} />,
        apr: <APRCell value={position.apr} />,
        // Add raw values for sorting
        _liquidityUSD: position.liquidityUSD,
        _feesUSD: position.feesUSD,
        _apr: position.apr,
        _inRange: position.inRange ? 1 : 0,
      })),
    [positions, positionsFees],
  )

  // Handle empty state
  if (!loading && positions.length === 0) {
    return (
      <div className='flex h-48 items-center justify-center rounded-xl bg-neutral-900/50'>
        <div className='text-center'>
          <p className='text-lg font-medium text-neutral-400'>No positions</p>
          <p className='mt-1 text-sm text-neutral-500'>Add liquidity to create your first position</p>
        </div>
      </div>
    )
  }

  return (
    <div className='w-full'>
      <div className='mb-3 flex items-center justify-between'>
        <h3 className='text-lg font-medium'>My Positions</h3>
        <span className='text-sm text-neutral-400'>
          {positions.length} position{positions.length !== 1 ? 's' : ''}
        </span>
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
