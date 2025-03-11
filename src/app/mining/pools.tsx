'use client'

import BigNumber from 'bignumber.js'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'

import ManageLiquidityModalV2 from '@/components/addLiquidity/manageLiquidityModal'
import { EmphasisButton } from '@/components/buttons/Button'
import IconGroup from '@/components/icongroup'
import Selection from '@/components/selection'
import Table from '@/components/table'
import { SortOption } from '@/components/table/SortOption'
import { Paragraph, TextHeading } from '@/components/typography'
import { useProject } from '@/context/ProjectProvider'
import { formatAmount } from '@/lib/utils'
import { useProtocolToken } from '@/state/assets'
import { usePools } from '@/state/pools/hooks'
import { useUserPreMiningData } from '@/state/preMining/hooks'
import { PreMiningPool } from '@/state/preMining/types'

import MyMiningPositions from './MyMiningPositions'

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

const calculateApr = (pool: PreMiningPool, protocolTokenPrice?: number) => {
  if (!pool || !protocolTokenPrice) return '~'

  // Get seconds per year
  const SECONDS_PER_YEAR = 365 * 24 * 60 * 60

  // Calculate rewards per year in protocol tokens
  // Note: rewardsPerSecond is already in wei, so we need to divide by 1e18
  const rewardsPerSecond = pool.rewardsPerSecond?.dividedBy(1e18).toNumber() || 0
  const rewardsPerYear = rewardsPerSecond * SECONDS_PER_YEAR

  // Calculate rewards per year in USD
  const rewardsPerYearUsd = rewardsPerYear * (protocolTokenPrice || 0)

  // Get total staked in USD
  const totalStakedUsd = pool.totalStaked
    ? pool.totalStaked
        .dividedBy(1e18)
        .times(pool.lpPrice || 0)
        .toNumber()
    : 0

  // Calculate APR
  if (totalStakedUsd === 0) return '∞'

  const apr = (rewardsPerYearUsd / totalStakedUsd) * 100

  // Return formatted APR with 2 decimal places
  // Cap at 10000% to prevent unrealistic numbers
  return Math.min(apr, 10000).toFixed(2)
}

export default function Pools({ initialPools = [] }) {
  const t = useTranslations()
  console.log('initialPools', initialPools)

  // Make sure this query key exactly matches what we set in the server component
  const { data: queryPools, isLoading: isLoadingPools } = usePools()
  const { data: preMiningPools, isLoading: isLoadingPreMining } = useUserPreMiningData()
  const { data: protocolTokens } = useProtocolToken()

  // Use server-provided pools until client-side hydration is complete
  const basePools = useMemo(() => {
    if (queryPools && queryPools.length > 0) {
      console.log('Using client-side query pools:', queryPools.length)
      return queryPools
    }

    console.log('Falling back to initial pools:', initialPools.length)
    return initialPools
  }, [initialPools, queryPools])

  // Merge data from both sources but ensure base pools render immediately
  const pools = useMemo(() => {
    // Always start with base pools for SSR
    if (!basePools || basePools.length === 0) {
      console.log('No base pools available, returning empty array')
      return []
    }

    console.log('Using base pools for rendering:', basePools.length)

    // If pre-mining data isn't loaded yet, show base pools with loading state
    if (!preMiningPools) {
      return basePools
    }

    // Create a map of pre-mining pools by stake token for quick lookup
    const preMiningPoolMap = preMiningPools.reduce((acc, pool) => {
      acc[pool.stakeToken.toLowerCase()] = pool
      return acc
    }, {})

    // Enhance base pools with pre-mining data when available
    return basePools.map(basePool => {
      const preMiningPool = preMiningPoolMap[basePool.address.toLowerCase()]
      if (preMiningPool) {
        return {
          ...basePool,
          allocPoint: preMiningPool.allocPoint,
          totalStaked: preMiningPool.totalStaked,
          lastRewardTime: preMiningPool.lastRewardTime,
          accRewardPerShare: preMiningPool.accRewardPerShare,
          depositFeeBP: preMiningPool.depositFeeBP,
          pid: preMiningPool.pid,
          rewardsPerSecond: preMiningPool.rewardsPerSecond,
          startTime: preMiningPool.startTime,
          endTime: preMiningPool.endTime,
          harvestEnabled: preMiningPool.harvestEnabled,
        }
      }
      // Return base pool with loading state for pre-mining data
      return basePool
    })
  }, [basePools, preMiningPools])

  const { currentProject } = useProject()
  const [currentPage, setCurrentPage] = useState(1)
  const [sort, setSort] = useState<SortOption>({
    label: 'Multiplier',
    value: 'multiplier',
    width: 'lg:w-[10%]',
    isDesc: true,
  } as SortOption)
  const [singleSideCurrentPage, setSingleSideCurrentPage] = useState(1)
  const [singleSideSort, setSingleSideSort] = useState<SortOption>({
    label: 'Multiplier',
    value: 'multiplier',
    width: 'lg:w-[10%]',
    isDesc: true,
  } as SortOption)

  // Rename state variables to match your convention
  const [isManageOpen, setIsManageOpen] = useState(false)
  const [selectedPool, setSelectedPool] = useState(null)

  // Separate pools into regular and single side (YieldIQ)
  const singleSidePools = pools?.filter(pool => pool.type?.toLowerCase() === 'yieldiq') || []
  const regularPools = pools?.filter(pool => pool.type?.toLowerCase() !== 'yieldiq') || []

  // Format pools data
  const formatPoolsData = poolsData =>
    poolsData.map(pool => {
      // Add null check for totalStaked
      const totalStakedBN =
        pool.totalStaked && BigNumber.isBigNumber(pool.totalStaked)
          ? pool.totalStaked
          : new BigNumber((pool.totalStaked || 0).toString())

      const totalStakedNum = Number(totalStakedBN.dividedBy(1e18).toString())
      const totalStakedUsdNum = Number(
        totalStakedBN
          .dividedBy(1e18)
          .times(pool.lpPrice || 0)
          .toString(),
      )

      // Check both loading states and if pre-mining data is missing
      const isLoadingThisPool = isLoadingPreMining || isLoadingPools || !preMiningPools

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
            {isLoadingThisPool ? (
              <div className='h-5 w-12 animate-pulse rounded-md bg-primary-500/30' />
            ) : (
              <Paragraph>{(Number(pool.allocPoint || 0) / 100).toFixed(2)}x</Paragraph>
            )}
          </div>
        ),
        apr: (
          <div className='flex items-center'>
            {isLoadingThisPool ? (
              <div className='h-5 w-14 animate-pulse rounded-md bg-primary-500/30' />
            ) : (
              <Paragraph>{calculateApr(pool, protocolTokens?.price)}%</Paragraph>
            )}
          </div>
        ),
        totalStakedUsdNum,
        totalStaked: (
          <div className='flex flex-col items-start'>
            {isLoadingThisPool ? (
              <div className='space-y-1.5'>
                <div className='h-5 w-24 animate-pulse rounded-md bg-primary-500/30' />
                <div className='h-3.5 w-20 animate-pulse rounded-md bg-primary-500/20' />
              </div>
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
            {isLoadingThisPool ? (
              <div className='h-8 w-16 animate-pulse rounded-md bg-primary-500/30' />
            ) : (
              <EmphasisButton
                data-action='add'
                onClick={() => {
                  setSelectedPool(pool)
                  setIsManageOpen(true)
                }}
              >
                Add & Stake
              </EmphasisButton>
            )}
          </div>
        ),
      }
    })

  // Sort the data first
  const sortPools = (poolsData, sortOption) =>
    [...poolsData].sort((a, b) => {
      if (sortOption.value === 'totalStaked') {
        const totalStakedA = a.totalStakedUsdNum || 0
        const totalStakedB = b.totalStakedUsdNum || 0
        return sortOption.isDesc ? totalStakedB - totalStakedA : totalStakedA - totalStakedB
      }
      if (sortOption.value === 'multiplier') {
        return sortOption.isDesc
          ? Number(b.allocPoint) - Number(a.allocPoint)
          : Number(a.allocPoint) - Number(b.allocPoint)
      }
      if (sortOption.value === 'apr') {
        const aprA = parseFloat(calculateApr(a, protocolTokens?.price) || '0')
        const aprB = parseFloat(calculateApr(b, protocolTokens?.price) || '0')
        return sortOption.isDesc ? aprB - aprA : aprA - aprB
      }
      return 0
    })

  // Sort first, then format
  const finalRegularPools = formatPoolsData(sortPools(regularPools, sort))
  const finalSingleSidePools = formatPoolsData(sortPools(singleSidePools, singleSideSort))

  // Update sortOptions to remove the Earnings column
  const updatedSortOptions = sortOptions.filter(option => option.value !== 'earnings')

  // Add view state
  const [view, setView] = useState('pools')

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

      {isLoadingPools && !pools.length ? (
        <div className='animate-pulse space-y-4'>
          <div className='h-8 w-48 rounded-md bg-primary-500/30' />
          <div className='h-64 rounded-lg bg-primary-500/20' />
        </div>
      ) : (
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
            <>
              <div>
                <Table
                  sortOptions={updatedSortOptions}
                  data={finalRegularPools}
                  sort={sort}
                  setSort={setSort}
                  currentPage={currentPage}
                  setCurrentPage={setCurrentPage}
                />
              </div>

              {finalSingleSidePools.length > 0 && (
                <div>
                  <TextHeading className='mb-4'>Single Side Staking</TextHeading>
                  <Table
                    sortOptions={updatedSortOptions}
                    data={finalSingleSidePools}
                    sort={singleSideSort}
                    setSort={setSingleSideSort}
                    currentPage={singleSideCurrentPage}
                    setCurrentPage={setSingleSideCurrentPage}
                  />
                </div>
              )}
            </>
          ) : (
            <MyMiningPositions
              pools={preMiningPools}
              isInactive={false}
              onManage={pool => {
                setSelectedPool(pool)
                setIsManageOpen(true)
              }}
            />
          )}
        </div>
      )}

      {selectedPool && (
        <ManageLiquidityModalV2 isOpen={isManageOpen} onClose={() => setIsManageOpen(false)} pool={selectedPool} />
      )}
    </div>
  )
}
