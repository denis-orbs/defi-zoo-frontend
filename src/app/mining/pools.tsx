'use client'

import BigNumber from 'bignumber.js'
import Image from 'next/image'
import { useState } from 'react'

import IconGroup from '@/components/icongroup'
import Table from '@/components/table'
import { SortOption } from '@/components/table/SortOption'
import { Paragraph, TextHeading } from '@/components/typography'
import { useProject } from '@/context/ProjectProvider'
import { formatAmount } from '@/lib/utils'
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

export default function Pools() {
  const { data: pools } = usePreMiningPools()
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

  console.log(singleSidePools)
  // Format pools data
  const formatPoolsData = poolsData =>
    poolsData.map(pool => {
      // Convert totalStaked to BigNumber if it's not already one
      const totalStakedBN = BigNumber.isBigNumber(pool.totalStaked)
        ? pool.totalStaked
        : new BigNumber(pool.totalStaked.toString())

      const totalStakedNum = Number(totalStakedBN.dividedBy(1e18).toString())
      const totalStakedUsdNum = Number(
        totalStakedBN
          .dividedBy(1e18)
          .times(pool.lpPrice || 0)
          .toString(),
      )

      // For single side pools, match deposit token with either token0 or token1
      const isSingleSide = pool.type?.toLowerCase() === 'yieldiq'
      console.log('Pool debug:', {
        symbol: pool.symbol,
        depositToken: pool.depositToken,
        token0Symbol: pool.token0?.symbol,
        token1Symbol: pool.token1?.symbol,
        token0Logo: pool.token0?.logoURI,
        token1Logo: pool.token1?.logoURI,
      })

      const depositTokenLogo = isSingleSide
        ? pool.depositToken === pool.token0?.symbol
          ? pool.token0?.logoURI
          : pool.token1?.logoURI
        : null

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
        multiplier: <Paragraph>{(Number(pool.allocPoint) / 100).toFixed(2)}x</Paragraph>,
        apr: <Paragraph>~</Paragraph>,
        totalStakedUsdNum,
        totalStaked: (
          <div className='flex flex-col items-start'>
            <Paragraph>{formatAmount(totalStakedNum)} LPs</Paragraph>
            <Paragraph className='text-sm text-gray-500'>${formatAmount(totalStakedUsdNum)}</Paragraph>
          </div>
        ),
      }
    })

  // Sort the data first
  const sortPools = (poolsData, sortOption) =>
    [...poolsData].sort((a, b) => {
      if (sortOption.value === 'totalStaked') {
        const totalStakedA = Number(
          a.totalStaked
            .dividedBy(1e18)
            .times(a.lpPrice || 0)
            .toString(),
        )
        const totalStakedB = Number(
          b.totalStaked
            .dividedBy(1e18)
            .times(b.lpPrice || 0)
            .toString(),
        )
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
    </div>
  )
}
