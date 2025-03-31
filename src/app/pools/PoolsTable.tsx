'use client'

import { useTranslations } from 'next-intl'
import { useMemo, useState } from 'react'

import AprDisplay from '@/components/apr'
import { EmphasisButton } from '@/components/buttons/Button'
import IconGroup from '@/components/icongroup'
import NextImage from '@/components/image/NextImage'
import Points from '@/components/points'
import Table from '@/components/table'
import { SortOption } from '@/components/table/SortOption'
import CustomTooltip from '@/components/tooltip'
import { Paragraph, TextHeading } from '@/components/typography'
import { formatAmount } from '@/lib/utils'
import { Pair } from '@/state/pairs/types'
import { Manager, PointData } from '@/state/pools/types'
import { InfoIcon } from '@/svgs'

// Import the constants
import { listPoolAddressSpecial } from './poolConstants'

const sortOptions: SortOption[] = [
  {
    label: 'Pair',
    value: 'pair',
    width: 'lg:w-[25%]',
    isDesc: true,
  },
  {
    label: 'APR',
    value: 'apr',
    width: 'lg:w-[20%]',
    isDesc: true,
  },
  {
    label: 'TVL',
    value: 'tvl',
    width: 'lg:w-[15%]',
    isDesc: true,
  },
  {
    label: 'Volume (24h)',
    value: 'volume',
    width: 'lg:w-[15%]',
    isDesc: true,
  },
  {
    label: 'Fees (24h)',
    value: 'fee',
    width: 'lg:w-[calc(25%-135px)]',
    isDesc: true,
  },
  {
    label: '',
    value: 'action',
    width: 'lg:w-[135px]',
    isDesc: false,
    disabled: true,
  },
]

interface PoolsTableProps {
  data: Pair[]
  initialSort?: SortOption
  onManagePool: (pair: Pair) => void
  hidePagination?: boolean
}

export default function PoolsTable({
  data,
  initialSort = sortOptions[2],
  onManagePool,
  hidePagination = false,
}: PoolsTableProps) {
  const [sort, setSort] = useState<SortOption>(initialSort)
  const [currentPage, setCurrentPage] = useState(1)
  const t = useTranslations()

  const sortedData = useMemo(
    () =>
      [...data].sort((a: Pair, b: Pair) => {
        switch (sort.value) {
          case 'pair':
            return sort.isDesc ? b.symbol.localeCompare(a.symbol) : a.symbol.localeCompare(b.symbol)
          case 'apr':
            return sort.isDesc
              ? (Number(b.highApr) || 0) - (Number(a.highApr) || 0)
              : (Number(a.highApr) || 0) - (Number(b.highApr) || 0)
          case 'tvl':
            return sort.isDesc
              ? (Number(b.tvlUSD) || 0) - (Number(a.tvlUSD) || 0)
              : (Number(a.tvlUSD) || 0) - (Number(b.tvlUSD) || 0)
          case 'volume':
            return sort.isDesc
              ? (Number(b.dayVolume) || 0) - (Number(a.dayVolume) || 0)
              : (Number(a.dayVolume) || 0) - (Number(b.dayVolume) || 0)
          case 'fee':
            return sort.isDesc
              ? (Number(b.dayFees) || 0) - (Number(a.dayFees) || 0)
              : (Number(a.dayFees) || 0) - (Number(b.dayFees) || 0)
          default:
            return 0
        }
      }),
    [data, sort.value, sort.isDesc],
  )

  const finalPools = useMemo(() => {
    let pinnedData = [...sortedData]

    // Handle pinned pools if needed
    const pinnedPools: string[] = []
    if (pinnedPools.length > 0) {
      pinnedData = sortedData
        .filter(item => pinnedPools.includes(item?.address))
        .concat(sortedData.filter(item => !pinnedPools.includes(item?.address)))
    }

    return pinnedData.map(pair => {
      // Calculate total APR by finding max APR including extra rewards for each subpool
      const subpoolAprs =
        pair?.subpools?.map(sub => {
          const baseApr = Number(sub?.gauge?.apr) || 0
          const extraRewardsApr = (sub?.extraRewards || [])
            .filter(reward => !reward.isFinished)
            .reduce((sum, reward) => sum + (Number(reward.apr) || 0), 0)
          return baseApr + extraRewardsApr
        }) || []

      // Find the maximum total APR across all subpools
      const maxTotalApr = subpoolAprs.length > 0 ? Math.max(...subpoolAprs) : Number(pair?.highApr) || 0

      return {
        pair: (
          <div className='flex items-center gap-3'>
            <IconGroup
              className='-space-x-2'
              classNames={{
                image: 'outline-2 w-7 h-7',
              }}
              logo1={pair?.token0?.logoURI}
              logo2={pair?.token1?.logoURI}
            />
            <div className='flex flex-col'>
              <TextHeading>{pair?.symbol}</TextHeading>
              <Paragraph className='text-sm'>{t(pair?.type === 'Volatile' ? 'Classic' : pair?.type)}</Paragraph>
            </div>

            {listPoolAddressSpecial.includes(pair?.address) && (
              <div className='flex items-center gap-2'>
                <div className='size-6' data-tooltip-id={`pool-special-${pair?.address}`}>
                  <NextImage
                    className='h-full w-full rounded-full object-cover'
                    alt='EtherFi'
                    src='/images/GQhgnIEbUAA4gjewe.jpeg'
                  />
                </div>
                <CustomTooltip id={`pool-special-${pair?.address}`} className='rounded-md !py-2' place='top'>
                  <TextHeading className='text-xs'>{t('Pool Special tooltip')}</TextHeading>
                </CustomTooltip>
              </div>
            )}
          </div>
        ),
        apr: (
          <>
            <AprDisplay
              apr={`${formatAmount(maxTotalApr, true)}%`}
              poolAddress={pair.address}
              withTooltip={pair?.subpools?.length > 0}
              boosted={pair?.subpools?.some(sub => (sub?.extraRewards || []).some(reward => !reward.isFinished))}
              rewardTokens={(() => {
                const allRewards = []
                if (pair?.subpools) {
                  for (const subpool of pair.subpools) {
                    if (subpool?.extraRewards) {
                      for (const reward of subpool.extraRewards) {
                        if (!reward.isFinished && reward.logoURI) {
                          allRewards.push({
                            logoURI: reward.logoURI,
                            symbol: reward.symbol,
                            apr: formatAmount(reward.apr, true),
                            address: reward.tokenAddress,
                            isFinished: false,
                          })
                        }
                      }
                    }
                  }
                }
                return allRewards
              })()}
              tooltip={
                <div className='flex flex-col gap-1'>
                  {pair?.subpools?.map((sub, idx) => {
                    const subExtraRewardsApr = (sub?.extraRewards || [])
                      .filter(reward => !reward.isFinished)
                      .reduce((sum, reward) => sum + (Number(reward.apr) || 0), 0)

                    const subTotalApr = (Number(sub?.gauge?.apr) || 0) + subExtraRewardsApr

                    return (
                      <div className='flex justify-between gap-2' key={`pair-${idx}`}>
                        <div className='flex gap-1'>
                          <TextHeading className='text-xs'>{sub?.title}</TextHeading>
                          {sub?.manager === Manager.ICHI && (
                            <Paragraph className='text-xs'>
                              {sub?.allowed0 ? sub?.token0?.symbol : sub?.allowed1 ? sub?.token1?.symbol : ''}
                            </Paragraph>
                          )}
                        </div>
                        <Paragraph className='text-xs'>{formatAmount(subTotalApr)}%</Paragraph>
                      </div>
                    )
                  })}

                  {pair?.subpools?.flatMap(sub =>
                    (sub?.extraRewards || [])
                      .filter(reward => !reward.isFinished)
                      .map((reward, index) => (
                        <div key={`extra-${index}`} className='flex justify-between gap-2'>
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
            <Points
              points={
                Array.from(
                  new Map(pair?.subpools?.flatMap(sub => sub.points || []).map(point => [point.name, point])).values(),
                ) as PointData[]
              }
            />
          </>
        ),
        tvl: (
          <div className='flex items-center gap-1'>
            <Paragraph className='min-w-0 flex-1 truncate'>${formatAmount(pair?.tvlUSD)}</Paragraph>
            <InfoIcon className='size-4 stroke-neutral-400' data-tooltip-id={`tvl-${pair?.address}`} />
            <CustomTooltip id={`tvl-${pair?.address}`}>
              <div className='flex flex-col gap-1'>
                <p>{`${formatAmount(pair?.reserve0)} ${pair?.token0?.symbol}`}</p>
                <p>{`${formatAmount(pair?.reserve1)} ${pair?.token1?.symbol}`}</p>
              </div>
            </CustomTooltip>
          </div>
        ),
        volume: <Paragraph className='w-full min-w-0 truncate'>${formatAmount(pair?.dayVolume)}</Paragraph>,
        fee: <Paragraph className='w-full min-w-0 truncate'>${formatAmount(pair?.dayFees)}</Paragraph>,
        action: (
          <EmphasisButton className='w-full lg:w-fit' onClick={() => onManagePool(pair)}>
            {t('Add')}
          </EmphasisButton>
        ),
      }
    })
  }, [sortedData, t, onManagePool])

  return (
    <Table
      sortOptions={sortOptions}
      data={finalPools}
      sort={sort}
      setSort={setSort}
      currentPage={currentPage}
      setCurrentPage={setCurrentPage}
      hidePagination={hidePagination}
    />
  )
}
