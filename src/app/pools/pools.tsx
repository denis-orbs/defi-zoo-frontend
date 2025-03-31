'use client'

import { BigNumber } from 'bignumber.js'
import { useTranslations } from 'next-intl'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useChainId } from 'wagmi'

import ProjectPools from '@/app/pools/projectPools'
import ManageLiquidityModalV2 from '@/components/addLiquidity/manageLiquidityModal'
import AprDisplay from '@/components/apr'
import { EmphasisButton, PrimaryButton } from '@/components/buttons/Button'
import Dropdown from '@/components/dropdown'
import IconGroup from '@/components/icongroup'
import NextImage from '@/components/image/NextImage'
import SearchInput from '@/components/input/SearchInput'
import Points from '@/components/points'
import Selection from '@/components/selection'
import Table from '@/components/table'
import { SortOption } from '@/components/table/SortOption'
import Toggle from '@/components/toggle'
import CustomTooltip from '@/components/tooltip'
import { Paragraph, TextHeading } from '@/components/typography'
import { FeatureFlag, isFeatureEnabled } from '@/config/featureFlag'
import { PAIR_TYPES } from '@/constant'
import { formatAmount } from '@/lib/utils'
import { usePairs } from '@/state/pairs/hooks'
import { Pair } from '@/state/pairs/types'
import { useClaimAllGaugeRewards } from '@/state/pools/hooks'
import { Manager, PointData, Pool } from '@/state/pools/types'
import { InfoIcon } from '@/svgs'

import AddLiquidityModal from './addLiquidityModal'
import ManageLiquidityModal from './ManageLiquidityModal'
import MyPositions from './MyPositions'
import { listPoolAddressSpecial, STRATEGIES } from './poolConstants'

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

export default function Pools({ initialPairs, initialPools }) {
  const [searchText, setSearchText] = useState('')
  const [isInactive, setIsInactive] = useState(false)
  const [isAddLiquidityOpen, setIsAddLiquidityOpen] = useState(false)
  const [sort, setSort] = useState(sortOptions[2])
  const [filter, setFilter] = useState(PAIR_TYPES.All)
  const [strategy, setStrategy] = useState(STRATEGIES.All)
  const [currentPage, setCurrentPage] = useState(1)
  const [view, setView] = useState('pools')
  console.log(initialPairs, 'initialPairs')
  console.log(initialPools, 'initialPools')
  const { data: pairs } = usePairs({ initialPairs, initialPools })
  const t = useTranslations()
  const [isManageOpen, setIsManageOpen] = useState(false)
  const [selectedPool, setSelectedPool] = useState(null)
  const { mutateAsync: claimAllRewards, isPending: isClaimAllPending } = useClaimAllGaugeRewards()

  const chainId = useChainId()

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

  const filteredPools = useMemo(() => {
    let final = pairs?.filter(pair => (isInactive ? pair?.highApr === 0 : pair?.highApr > 0)) || []

    final =
      filter === PAIR_TYPES.All
        ? final
        : final.filter(item => item?.type === (filter === PAIR_TYPES.CLASSIC ? 'Volatile' : filter))

    const res =
      filter !== PAIR_TYPES.LSD || strategy === STRATEGIES.All
        ? final
        : final.filter(
            item =>
              !!item?.subpools?.find(sub => {
                switch (strategy) {
                  case STRATEGIES.Gamma:
                    return sub.manager === Manager.GAMMA
                  case STRATEGIES.DefiEdge:
                    return sub.manager === Manager.DEFIEDGE
                  case STRATEGIES.ICHI:
                    return sub.manager === Manager.ICHI
                  default:
                    return false
                }
              }),
          )

    return !searchText
      ? res
      : res?.filter(item => {
          const searchQuery = searchText.toLowerCase()
          const withSpace = item?.symbol?.replace('/', ' ')
          const withComma = item?.symbol?.replace('/', ',')

          const strategyMatch = item?.subpools?.some(sub => {
            // Match by manager name (Gamma, DefiEdge, ICHI)
            if (sub.manager?.toLowerCase().includes(searchQuery)) return true
            // Match by strategy name from STRATEGIES enum
            return Object.values(STRATEGIES).some(
              strategyName =>
                sub?.title?.toLowerCase().includes(strategyName.toLowerCase()) &&
                strategyName.toLowerCase().includes(searchQuery),
            )
          })
          const typeMatch = (() => {
            const poolType = item?.type?.toLowerCase()

            // Convert "classic" search to match "volatile" type
            if (searchQuery === 'classic' && poolType === 'volatile') return true

            return poolType.includes(searchQuery)
          })()

          return (
            item?.symbol?.toLowerCase().includes(searchQuery) ||
            withSpace?.toLowerCase().includes(searchQuery) ||
            withComma?.toLowerCase().includes(searchQuery) ||
            strategyMatch ||
            typeMatch
          )
        })
  }, [filter, strategy, searchText, pairs, isInactive])

  const sortedData = useMemo(
    () =>
      [...filteredPools].sort((a: Pair, b: Pair) => {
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
    [filteredPools, sort.value, sort.isDesc],
  )

  const finalPools = useMemo(() => {
    let data = []

    const pinnedPools = []
    if (Array.isArray(sortedData) && sortedData?.length) {
      if (pinnedPools.length) {
        data = sortedData
          .filter(item => pinnedPools.includes(item?.address))
          .concat(sortedData.filter(item => !pinnedPools.includes(item?.address)))
      } else {
        data = [...sortedData]
      }
    }

    return data.map(pair => {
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
                            <Paragraph className='text-xs'>{sub?.allowed?.symbol}</Paragraph>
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
          <EmphasisButton
            className='w-full lg:w-fit'
            onClick={() => {
              setSelectedPool(pair)
              setIsManageOpen(true)
            }}
          >
            {t('Add')}
          </EmphasisButton>
        ),
      }
    })
  }, [sortedData, t])

  const strategySelections = useMemo(
    () =>
      Object.values(STRATEGIES).map(ele => ({
        label: ele,
        active: ele === strategy,
        onClickHandler: () => {
          setStrategy(ele)
        },
      })),
    [strategy],
  )

  useEffect(() => {
    setCurrentPage(1)
  }, [filter, strategy, searchText, isInactive])

  const handleManagePosition = useCallback((pool: Pool) => {
    setSelectedPool(pool)
    setIsManageOpen(true)
  }, [])

  const positionsWithBalance = useMemo(
    () =>
      sortedData?.filter(pair =>
        pair.subpools?.some(pool => {
          const hasBalance = pool.account && pool.account.gaugeBalance?.gt(0)
          // Filter based on inactive state
          return isInactive ? !pool.gauge.isAlive && hasBalance : pool.gauge.isAlive && hasBalance
        }),
      ) || [],
    [sortedData, isInactive],
  )

  const totalRewards = useMemo(
    () =>
      positionsWithBalance.reduce((total, pair) => {
        const pairRewards = pair.subpools?.reduce(
          (poolTotal, pool) => poolTotal.plus(pool.account?.earnedUsd || 0),
          new BigNumber(0),
        )
        return total.plus(pairRewards || 0)
      }, new BigNumber(0)),
    [positionsWithBalance],
  )

  const handleClaimAll = useCallback(async () => {
    try {
      const gaugeAddresses = positionsWithBalance
        .flatMap(pair => pair.subpools)
        .filter(pool => pool?.account?.gaugeEarned?.gt(0))
        .map(pool => pool.gauge.address)

      const amount = positionsWithBalance.reduce((total, pair) => {
        const pairRewards = pair.subpools?.reduce(
          (poolTotal, pool) => poolTotal.plus(pool.account?.gaugeEarned || 0),
          new BigNumber(0),
        )
        return total.plus(pairRewards || 0)
      }, new BigNumber(0))

      await claimAllRewards({ gaugeAddresses, amount: formatAmount(amount) })
    } catch (error) {
      console.error('Failed to claim all rewards:', error)
    }
  }, [claimAllRewards, positionsWithBalance])

  return (
    <div>
      <ProjectPools initialPools={initialPools} />
      <div className='mt-6 flex flex-col gap-4'>
        <div className='flex items-center justify-between'>
          <TextHeading className='text-xl'>
            {isInactive
              ? t(`Inactive ${view === 'pools' ? 'Pools' : 'Staked Positions'}`)
              : t(`Active ${view === 'pools' ? 'Pools' : 'Staked Positions'}`)}
          </TextHeading>
          <Toggle
            className='lg:hidden'
            checked={isInactive}
            onChange={() => setIsInactive(!isInactive)}
            toggleId='active'
            label={`Inactive ${view === 'pools' ? 'Pools' : 'Positions'}`}
          />
        </div>
        <div className='flex flex-col items-center justify-between gap-4 lg:flex-row'>
          <div className='flex w-full flex-col gap-4 lg:w-auto lg:flex-row lg:gap-2'>
            <SearchInput
              className='w-full lg:w-[220px]'
              val={searchText}
              setVal={setSearchText}
              onClear={() => setSearchText('')}
            />
            <>
              <Dropdown
                className='w-full lg:w-[220px]'
                data={Object.values(PAIR_TYPES).map(item => ({
                  label: item,
                  value: item,
                  width: 'w-full lg:w-[220px]',
                }))}
                selected={filter}
                setSelected={ele => setFilter(ele.label)}
                placeHolder='Choose Category'
                listClassNames=''
              />
              {filter === PAIR_TYPES.LSD && <Selection data={strategySelections} isFull />}
            </>
            <Toggle
              className='hidden lg:flex'
              checked={isInactive}
              onChange={() => setIsInactive(!isInactive)}
              toggleId='active'
              label={`Inactive ${view === 'pools' ? 'Pools' : 'Positions'}`}
            />
            <div className='flex items-center justify-between gap-2 lg:hidden'>
              <Paragraph>{t('Sort By')}</Paragraph>
              <Dropdown
                data={sortOptions.slice(0, sortOptions.length - 1)}
                selected={sort ? `${sort.label}` : ''}
                setSelected={ele => setSort({ ...ele, isDesc: ele.isDesc ?? false, disabled: ele.disabled ?? false })}
                placeHolder='Choose Sort'
              />
            </div>
          </div>
          <div className='flex w-full items-center gap-2 lg:w-auto'>
            <Selection className='flex-1 lg:w-[250px]' data={viewSelections} isFull />
            {view === 'pools' ? (
              <PrimaryButton className='w-full lg:w-auto lg:min-w-[185px]' onClick={() => setIsAddLiquidityOpen(true)}>
                {t('Add Liquidity')}
              </PrimaryButton>
            ) : (
              <PrimaryButton
                className='w-full lg:w-auto lg:min-w-[185px]'
                onClick={handleClaimAll}
                disabled={isClaimAllPending}
              >
                {`${t('Claim All')} ($${formatAmount(totalRewards)})`}
              </PrimaryButton>
            )}
          </div>
        </div>

        {view === 'pools' ? (
          <Table
            sortOptions={sortOptions}
            data={finalPools}
            sort={sort}
            setSort={setSort}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
          />
        ) : (
          <MyPositions positionsWithBalance={positionsWithBalance} onManage={handleManagePosition} />
        )}
      </div>

      <AddLiquidityModal popup={isAddLiquidityOpen} setPopup={setIsAddLiquidityOpen} />
      {selectedPool &&
        (isFeatureEnabled(chainId, FeatureFlag.V2ManageLiquidity) ? (
          <ManageLiquidityModalV2 isOpen={isManageOpen} onClose={() => setIsManageOpen(false)} pair={selectedPool} />
        ) : (
          <ManageLiquidityModal
            popup={isManageOpen}
            setPopup={setIsManageOpen}
            setSelectedPool={setSelectedPool}
            pool={selectedPool}
            isSingleDeposit={selectedPool?.type?.includes('YieldIQ')}
          />
        ))}
    </div>
  )
}
