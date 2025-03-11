'use client'

import { useTranslations } from 'next-intl'
import { Suspense, useMemo, useState } from 'react'

import ManageLiquidityModalV2 from '@/components/addLiquidity/manageLiquidityModal'
import Selection from '@/components/selection'
import { SortOption } from '@/components/table/SortOption'
import { Paragraph, TextHeading } from '@/components/typography'
import { useProject } from '@/context/ProjectProvider'

import MyMiningPositions from './MyMiningPositions'
import PoolsTable from './poolsTable'
import PoolsTableSkeleton from './poolsTableSkeleton'

// Export sort options for use in other components
export const sortOptions: SortOption[] = [
  {
    label: 'Pool',
    value: 'pool',
    width: 'lg:w-[30%]',
    isDesc: true,
  },
  {
    label: 'Multiplier',
    value: 'multiplier',
    width: 'lg:w-[15%]',
    isDesc: true,
  },
  {
    label: 'APR',
    value: 'apr',
    width: 'lg:w-[10%]',
    isDesc: true,
  },
  {
    label: 'Total Staked',
    value: 'totalStaked',
    width: 'lg:w-[20%]',
    isDesc: true,
  },
  {
    label: 'My Stake',
    value: 'myStake',
    width: 'lg:w-[15%]',
    isDesc: true,
  },
  {
    label: 'Earnings',
    value: 'earnings',
    width: 'lg:w-[10%]',
    isDesc: true,
  },
]

// const calculateApr = (pool: PreMiningPool, protocolTokenPrice?: number) => {
//   if (!pool || !protocolTokenPrice) return '~'

//   // Get seconds per year
//   const SECONDS_PER_YEAR = 365 * 24 * 60 * 60

//   // Calculate rewards per year in protocol tokens
//   // Note: rewardsPerSecond is already in wei, so we need to divide by 1e18
//   const rewardsPerSecond = pool.rewardsPerSecond?.dividedBy(1e18).toNumber() || 0
//   const rewardsPerYear = rewardsPerSecond * SECONDS_PER_YEAR

//   // Calculate rewards per year in USD
//   const rewardsPerYearUsd = rewardsPerYear * (protocolTokenPrice || 0)

//   // Get total staked in USD
//   const totalStakedUsd = pool.totalStaked
//     ? pool.totalStaked
//         .dividedBy(1e18)
//         .times(pool.lpPrice || 0)
//         .toNumber()
//     : 0

//   // Calculate APR
//   if (totalStakedUsd === 0) return '∞'

//   const apr = (rewardsPerYearUsd / totalStakedUsd) * 100

//   // Return formatted APR with 2 decimal places
//   // Cap at 10000% to prevent unrealistic numbers
//   return Math.min(apr, 10000).toFixed(2)
// }

export default function Pools({ initialPools = [] }) {
  const t = useTranslations()

  // State for UI elements
  const { currentProject } = useProject()
  const [view, setView] = useState('pools')
  const [isManageOpen, setIsManageOpen] = useState(false)
  const [selectedPool, setSelectedPool] = useState(null)

  // Add view selections
  const viewSelections = useMemo(
    () => [
      {
        label: 'Pools',
        active: view === 'pools',
        onClickHandler: () => setView('pools'),
      },
      {
        label: 'My Positions',
        active: view === 'positions',
        onClickHandler: () => setView('positions'),
      },
    ],
    [view],
  )

  return (
    <div className='flex flex-col gap-8'>
      <div className='flex flex-col gap-2'>
        <h1 className='text-4xl font-bold text-neutral-100 md:text-5xl'>Pre Mining</h1>
        <Paragraph className='max-w-3xl text-neutral-300'>
          Pair your tokens to provide liquidity. Stake the LP tokens to earn fees and participate in early{' '}
          {currentProject.token.symbol} mining.{' '}
          <a
            href={currentProject.socials.docs}
            target='_blank'
            rel='noopener noreferrer'
            className='text-primary-500 hover:text-primary-400'
          >
            Learn More
          </a>
        </Paragraph>
      </div>

      <div className='flex flex-col gap-4'>
        <div className='flex items-center justify-between'>
          <TextHeading className='text-xl'>
            {t(`Active ${view === 'pools' ? 'Pools' : 'Staked Positions'}`)}
          </TextHeading>
          <div className='flex w-full items-center gap-2 lg:w-auto'>
            <Selection className='flex-1 lg:w-[250px]' data={viewSelections} isFull />
          </div>
        </div>

        {view === 'pools' ? (
          <Suspense fallback={<PoolsTableSkeleton />}>
            <PoolsTable
              initialPools={initialPools}
              onManage={pool => {
                setSelectedPool(pool)
                setIsManageOpen(true)
              }}
            />
          </Suspense>
        ) : (
          <MyMiningPositions
            pools={[]} // This will be hydrated client-side
            isInactive={false}
            onManage={pool => {
              setSelectedPool(pool)
              setIsManageOpen(true)
            }}
          />
        )}
      </div>

      {selectedPool && (
        <ManageLiquidityModalV2 isOpen={isManageOpen} onClose={() => setIsManageOpen(false)} pool={selectedPool} />
      )}
    </div>
  )
}
