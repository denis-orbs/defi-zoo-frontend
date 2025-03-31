'use client'

import { BigNumber } from 'bignumber.js'
import { useTranslations } from 'next-intl'
import { useCallback, useMemo, useState } from 'react'
import { useChainId } from 'wagmi'

import PoolsTable from '@/app/pools/PoolsTable'
import ProjectPools from '@/app/pools/projectPools'
import ManageLiquidityModalV2 from '@/components/addLiquidity/manageLiquidityModal'
import { PrimaryButton } from '@/components/buttons/Button'
import Dropdown from '@/components/dropdown'
import SearchInput from '@/components/input/SearchInput'
import Selection from '@/components/selection'
import Toggle from '@/components/toggle'
import { TextHeading } from '@/components/typography'
import { FeatureFlag, isFeatureEnabled } from '@/config/featureFlag'
import { PAIR_TYPES } from '@/constant'
import { formatAmount } from '@/lib/utils'
import { usePairs } from '@/state/pairs/hooks'
import { Pair } from '@/state/pairs/types'
import { useClaimAllGaugeRewards } from '@/state/pools/hooks'
import { Manager, Pool } from '@/state/pools/types'

import AddLiquidityModal from './addLiquidityModal'
import ManageLiquidityModal from './ManageLiquidityModal'
import MyPositions from './MyPositions'
import { STRATEGIES } from './poolConstants'

export default function PoolsPage() {
  const [searchText, setSearchText] = useState('')
  const [isInactive, setIsInactive] = useState(false)
  const [isAddLiquidityOpen, setIsAddLiquidityOpen] = useState(false)
  const [filter, setFilter] = useState(PAIR_TYPES.All)
  const [strategy, setStrategy] = useState(STRATEGIES.All)
  const [view, setView] = useState('pools')
  const { data: pairs } = usePairs()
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

  const handleManagePosition = useCallback((pool: Pool) => {
    setSelectedPool(pool)
    setIsManageOpen(true)
  }, [])

  const handleManagePool = useCallback((pair: Pair) => {
    setSelectedPool(pair)
    setIsManageOpen(true)
  }, [])

  const positionsWithBalance = useMemo(
    () =>
      filteredPools?.filter(pair =>
        pair.subpools?.some(pool => {
          const hasBalance = pool.account && pool.account.gaugeBalance?.gt(0)
          // Filter based on inactive state
          return isInactive ? !pool.gauge.isAlive && hasBalance : pool.gauge.isAlive && hasBalance
        }),
      ) || [],
    [filteredPools, isInactive],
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
      <ProjectPools />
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
          <PoolsTable data={filteredPools} onManagePool={handleManagePool} />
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
