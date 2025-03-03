'use client'

import BigNumber from 'bignumber.js'
import Image from 'next/image'
import { useMemo, useState } from 'react'

import IconGroup from '@/components/icongroup'
import Table from '@/components/table'
import { SortOption } from '@/components/table/SortOption'
import { Paragraph, TextHeading } from '@/components/typography'
import { useProject } from '@/context/ProjectProvider'
import { formatAmount } from '@/lib/utils'
import { usePools } from '@/state/pools/hooks'
import { usePreMiningPools } from '@/state/preMining/hooks'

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

export default function Pools({ initialPools = [] }) {
  console.log('initialPools', initialPools)

  // Make sure this query key exactly matches what we set in the server component
  const { data: queryPools, isLoading: isLoadingPools } = usePools()
  const { data: preMiningPools, isLoading: isLoadingPreMining } = usePreMiningPools()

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
    // Guard against empty data
    if (!basePools || basePools.length === 0) {
      console.log('No base pools available, returning empty array')
      return []
    }

    console.log('Using base pools for rendering:', basePools.length)

    // If pre-mining data isn't loaded yet, just use base pools
    if (!preMiningPools) {
      return basePools
    }

    // Create a map of pre-mining pools by address for quick lookup
    const preMiningPoolMap = preMiningPools.reduce((acc, pool) => {
      acc[pool.address.toLowerCase()] = pool
      return acc
    }, {})

    // Enrich base pools with pre-mining data when available
    return basePools.map(basePool => {
      const preMiningPool = preMiningPoolMap[basePool.address.toLowerCase()]
      if (preMiningPool) {
        // Return the pre-mining pool but PRESERVE token data from base pool
        return {
          ...basePool,
          ...preMiningPool,
          // Explicitly preserve token data to prevent image loss
          token0: {
            ...preMiningPool.token0,
            logoURI: basePool.token0?.logoURI || preMiningPool.token0?.logoURI,
            symbol: basePool.token0?.symbol || preMiningPool.token0?.symbol,
          },
          token1: {
            ...preMiningPool.token1,
            logoURI: basePool.token1?.logoURI || preMiningPool.token1?.logoURI,
            symbol: basePool.token1?.symbol || preMiningPool.token1?.symbol,
          },
        }
      }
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

  // Separate pools into regular and single side (YieldIQ)
  const singleSidePools = pools?.filter(pool => pool.type?.toLowerCase() === 'yieldiq') || []
  const regularPools = pools?.filter(pool => pool.type?.toLowerCase() !== 'yieldiq') || []

  // Format pools data
  const formatPoolsData = poolsData =>
    poolsData.map(pool => {
      // Add null check for totalStaked
      const totalStakedBN = BigNumber.isBigNumber(pool.totalStaked)
        ? pool.totalStaked
        : new BigNumber((pool.totalStaked || 0).toString())

      const totalStakedNum = Number(totalStakedBN.dividedBy(1e18).toString())
      const totalStakedUsdNum = Number(
        totalStakedBN
          .dividedBy(1e18)
          .times(pool.lpPrice || 0)
          .toString(),
      )

      // For single side pools, match deposit token with either token0 or token1
      const isSingleSide = pool.type?.toLowerCase() === 'yieldiq'
      const depositTokenLogo = isSingleSide
        ? pool.depositToken === pool.token0?.symbol
          ? pool.token0?.logoURI
          : pool.token1?.logoURI
        : null

      // Check if this pool is being loaded from pre-mining data
      const isLoadingThisPool = isLoadingPreMining && basePools?.some(p => p.address === pool.address)

      return {
        pool: (
          <div className='flex items-center gap-3'>
            {isSingleSide ? (
              <Image src={depositTokenLogo} alt='token' width={28} height={28} className='rounded-full' />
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
              <div className='h-4 w-12 animate-pulse rounded-md bg-primary-500/30' />
            ) : (
              <Paragraph>{(Number(pool.allocPoint) / 100).toFixed(2)}x</Paragraph>
            )}
          </div>
        ),
        apr: (
          <div className='flex items-center'>
            {isLoadingThisPool ? (
              <div className='h-4 w-12 animate-pulse rounded-md bg-primary-500/30' />
            ) : (
              <Paragraph>~</Paragraph>
            )}
          </div>
        ),
        totalStakedUsdNum,
        totalStaked: (
          <div className='flex flex-col items-start'>
            {isLoadingThisPool ? (
              <div className='space-y-1.5'>
                <div className='h-4 w-24 animate-pulse rounded-md bg-primary-500/30' />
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
          <div className='flex flex-col items-start'>
            {isLoadingThisPool ? (
              <div className='h-4 w-16 animate-pulse rounded-md bg-primary-500/30' />
            ) : (
              <Paragraph>-</Paragraph>
            )}
          </div>
        ),
        earnings: (
          <div className='flex items-center'>
            {isLoadingThisPool ? (
              <div className='h-4 w-16 animate-pulse rounded-md bg-primary-500/30' />
            ) : (
              <Paragraph>-</Paragraph>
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
      return 0
    })

  // Sort first, then format
  const finalRegularPools = formatPoolsData(sortPools(regularPools, sort))
  const finalSingleSidePools = formatPoolsData(sortPools(singleSidePools, singleSideSort))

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
        <>
          <div>
            <TextHeading className='mb-4'>Liquidity Mining</TextHeading>
            <Table
              sortOptions={sortOptions}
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
                sortOptions={sortOptions}
                data={finalSingleSidePools}
                sort={singleSideSort}
                setSort={setSingleSideSort}
                currentPage={singleSideCurrentPage}
                setCurrentPage={setSingleSideCurrentPage}
              />
            </div>
          )}
        </>
      )}
    </div>
  )
}
