'use client'

import React, { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { unichain } from 'viem/chains'
import { useChainId } from 'wagmi'

import MyPoolsPositionsTable from '@/app/pools/MyPoolsPositionsTable'
import PoolsTable from '@/app/pools/PoolsTable'
import Dropdown from '@/components/dropdown'
import SearchInput from '@/components/input/SearchInput'
import ClaimAllMerklReward from '@/components/merklReward/ClaimAllMerklReward'
import Selection from '@/components/selection'
import { useTableParams } from '@/components/serverTable/useTableParams'
import Toggle from '@/components/toggle'
import { SupportedChainIds } from '@/config/chains'
import { FeatureFlag, isFeatureEnabled } from '@/config/featureFlag'
import { getIdoConfig } from '@/config/ido'
import { PoolType } from '@/constant'
import { usePairs } from '@/state/pairs'
import { usePools, usePromotedPools } from '@/state/pools/hooks'
import { Manager } from '@/state/pools/types'

import { AddLiquidityGlobalButton, ClaimAllButton } from './ActionButtons'
import PoolsCountdown from './PoolsCountdown'
import ProjectPools from './ProjectPools'

// i18n translation keys
// t('All')
// t('Conc Liquidity')
// t('Stable')
// t('Classic')

// Define strategies enum
enum Strategy {
  ALL = 'All',
  GAMMA = 'Gamma',
  DEFIEDGE = 'Defiedge',
  ICHI = 'Ichi',
}

interface Props {
  initialPairs?: any[]
  initialPools?: any[]
}

export default function ClientPoolsDataWrapper({ initialPairs, initialPools }: Props) {
  const { t } = useTranslation()
  // Use the hook to handle table params (without poolType and strategy)
  const { page, sort, isDesc, tab, search, setTab, setSearch } = useTableParams({
    defaultSort: 'liquidity',
    defaultTab: 'pools',
  })
  const chainId = useChainId()
  const idoConfig = getIdoConfig(chainId as SupportedChainIds)
  const isMerklRewardsEnabled = isFeatureEnabled(chainId as SupportedChainIds, FeatureFlag.MerklRewards)
  // Move poolType and strategy to local state
  const [poolType, setPoolType] = useState(PoolType.ALL)
  const [strategy, setStrategy] = useState(Strategy.ALL)

  const { data: pairs } = usePairs({ initialPairs, initialPools })
  const { data: promotedPools } = usePromotedPools({ initialPools })
  const { data: pools } = usePools()
  const userPools = useMemo(() => pools.filter(item => item?.account?.totalLp?.gt(0) ?? false), [pools])

  // Local state - just for React's controlled inputs
  const [searchText, setSearchText] = useState(search)

  // Add state for inactive pools toggle
  const [isInactive, setIsInactive] = useState(false)

  // Generate strategy selections for dropdown
  const strategySelections = useMemo(
    () =>
      Object.values(Strategy).map(item => ({
        label: item,
        active: item === strategy,
        onClickHandler: () => setStrategy(item),
      })),
    [strategy, setStrategy],
  )

  const existConcLiquidity = useMemo(() => pairs?.some(pair => pair?.type === PoolType.CONCENTRATED), [pairs])

  const pairsWithUserPools = useMemo(() => {
    if (!pairs || !userPools) return []

    return pairs
      .map(pair => {
        const matchAtPair = userPools.find(up => up.address.toLowerCase() === pair.address.toLowerCase())

        const matchAtSubpool = pair.subpools?.find(subpool =>
          userPools.some(up => up.address.toLowerCase() === subpool.address.toLowerCase()),
        )

        const userPool =
          matchAtPair ||
          (matchAtSubpool
            ? userPools.find(up => up.address.toLowerCase() === matchAtSubpool.address.toLowerCase())
            : null)

        return {
          ...pair,
          userPool,
        }
      })
      .filter(pair => pair.userPool) // mantener solo los que sí tienen relación
  }, [pairs, userPools])

  // Filter pairs by active/inactive status, type, strategy and search
  const filteredPairs = useMemo(() => {
    if (!pairs) return []

    let filtered = []

    // TODO: REMOVE THIS AFTER TESTING
    if (chainId === 130) {
      filtered = pairs
    } else {
      // First filter by active/inactive status
      filtered = pairs.filter(pair => (isInactive ? pair?.highApr === 0 : pair?.highApr > 0))
    }

    if (poolType !== PoolType.ALL) {
      filtered = filtered.filter(item => {
        // Handle "CLASSIC" mapping to "Volatile" type
        if (poolType === PoolType.CLASSIC) {
          return item?.type === 'Volatile'
        }
        // For other pool types, directly compare with the item's type
        return item?.type === poolType
      })
    }

    // Filter by strategy regardless of pool type selection
    if (strategy !== Strategy.ALL) {
      filtered = filtered.filter(item =>
        item?.subpools?.some(sub => {
          switch (strategy) {
            case Strategy.GAMMA:
              return sub.manager === Manager.GAMMA
            case Strategy.DEFIEDGE:
              return sub.manager === Manager.DEFIEDGE
            case Strategy.ICHI:
              return sub.manager === Manager.ICHI
            default:
              return false
          }
        }),
      )
    }

    // Finally filter by search text
    if (!search) return filtered

    const lowerSearch = search.toLowerCase()
    return filtered.filter(pair => {
      const symbol = pair.symbol?.toLowerCase() || ''
      const withSpace = symbol.replace('/', ' ')
      const withComma = symbol.replace('/', ',')

      // Match by pool type
      const typeMatch = pair?.type?.toLowerCase().includes(lowerSearch)

      // Match by strategy/manager
      const strategyMatch = pair?.subpools?.some(sub => {
        // Match by manager name (Gamma, DefiEdge, ICHI)
        if (sub.manager?.toLowerCase().includes(lowerSearch)) return true

        // Match by strategy name
        return Object.values(Strategy).some(
          strategyName =>
            sub?.title?.toLowerCase().includes(strategyName.toLowerCase()) &&
            strategyName.toLowerCase().includes(lowerSearch),
        )
      })

      return (
        symbol.includes(lowerSearch) ||
        withSpace.includes(lowerSearch) ||
        withComma.includes(lowerSearch) ||
        typeMatch ||
        strategyMatch
      )
    })
  }, [pairs, isInactive, poolType, strategy, search, chainId])

  const filteredUserPools = useMemo(() => {
    if (!pairsWithUserPools) return []
    let filtered = pairsWithUserPools
    if (poolType !== PoolType.ALL) {
      filtered = pairsWithUserPools.filter(item => item?.type.toLowerCase() === poolType.toLowerCase())
    }
    if (!search) return filtered

    const lowerSearch = search.toLowerCase()
    return filtered.filter(pool => {
      const symbol = pool.symbol?.toLowerCase() || ''
      const withSpace = symbol.replace('/', ' ')
      const withComma = symbol.replace('/', ',')

      const typeMatch = pool?.type?.toLowerCase().includes(lowerSearch)

      return (
        symbol.includes(lowerSearch) || withSpace.includes(lowerSearch) || withComma.includes(lowerSearch) || typeMatch
      )
    })
  }, [pairsWithUserPools, poolType, search])

  // Handle search input changes with debounce
  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchText(value) // Update local state immediately for UI
      setSearch(value) // Update URL params
    },
    [setSearch],
  )

  // View selection options
  const viewSelections = React.useMemo(
    () => [
      {
        label: t('Pools'),
        active: tab === 'pools',
        onClickHandler: () => setTab('pools'),
      },
      {
        label: t('My Positions'),
        active: tab === 'positions',
        onClickHandler: () => setTab('positions'),
      },
    ],
    [tab, setTab, t],
  )

  // Calculate positions with rewards for the ClaimAllButton
  const positionsWithRewards = useMemo(() => {
    if (!filteredPairs) return []
    return filteredPairs.filter(pair => pair.subpools?.some(pool => pool?.account?.earnedUsd?.gt(0)))
  }, [filteredPairs])

  // Check if countdown timestamp has passed
  const countdownTimestamp = 1752710400
  const isCountdownActive = useMemo(() => {
    const now = Math.floor(Date.now() / 1000) // Current time in seconds
    return now < countdownTimestamp
  }, [countdownTimestamp])

  return (
    <div className='flex flex-col gap-4'>
      {idoConfig && chainId === unichain.id && isCountdownActive && (
        <div className='flex flex-col gap-6 rounded-xl border border-neutral-800 bg-neutral-900 p-6'>
          <PoolsCountdown timestamp={countdownTimestamp} />
        </div>
      )}

      {/* Our Top Pools Section - HIDDEN ON UNICHAIN ONLY UNTIL COUNTDOWN EXPIRES */}
      {(chainId !== unichain.id || !isCountdownActive) && promotedPools && <ProjectPools pools={promotedPools} />}

      <div className='flex flex-col items-center justify-between gap-4 lg:flex-row'>
        <div className='flex w-full flex-col gap-4 lg:w-auto lg:flex-row lg:gap-2'>
          <SearchInput
            className='container-round w-full lg:w-[220px]'
            val={searchText}
            setVal={handleSearchChange}
            onClear={() => handleSearchChange('')}
            placeholder={t('Search pools')}
          />

          <Dropdown
            className='container-round w-full lg:w-[220px]'
            data={Object.values(PoolType).map(item => ({
              label: t(item),
              value: item,
              width: 'w-full lg:w-[220px]',
            }))}
            selected={poolType}
            setSelected={val => {
              setPoolType(val.value as PoolType)
              if (val.value !== PoolType.CONCENTRATED) setStrategy(Strategy.ALL)
            }}
            placeHolder={t('Choose Category')}
          />

          {/* Show strategy selection only for LSD pools */}
          {poolType === PoolType.CONCENTRATED && <Selection data={strategySelections} isFull />}

          {/* Toggle and view selection on same row for mobile */}
          <div className='flex w-full items-center justify-end gap-2 lg:hidden'>
            <div className='flex flex-1 items-center'>
              {tab === 'pools' && (
                <Toggle
                  className='flex items-center'
                  checked={isInactive}
                  onChange={() => setIsInactive(!isInactive)}
                  toggleId='active-mobile'
                  label={t('Inactive Pools')}
                />
              )}
            </div>
            <Selection className='w-[180px]' data={viewSelections} isFull />
          </div>

          {/* Toggle for desktop only */}
          {tab === 'pools' && (
            <Toggle
              className='hidden items-center lg:flex'
              checked={isInactive}
              onChange={() => setIsInactive(!isInactive)}
              toggleId='active-desktop'
              label={t('Inactive Pools')}
            />
          )}
        </div>

        <div className='flex w-full flex-col gap-2 lg:w-auto lg:flex-row'>
          {/* View selection for desktop only */}
          <Selection className='container-round hidden w-[250px] lg:flex' data={viewSelections} isFull />

          {/* Action button by itself */}
          {tab === 'pools' ? (
            <AddLiquidityGlobalButton />
          ) : isMerklRewardsEnabled ? (
            <ClaimAllMerklReward />
          ) : (
            <ClaimAllButton positionsWithRewards={positionsWithRewards} />
          )}
        </div>
      </div>

      {tab === 'pools' ? (
        <PoolsTable
          pairs={filteredPairs}
          searchText={search}
          currentPage={page}
          currentSort={sort}
          isDescSort={isDesc}
          currentTab={tab}
          existConcLiquidity={existConcLiquidity}
        />
      ) : (
        <MyPoolsPositionsTable
          pairs={filteredUserPools}
          searchText={search}
          currentPage={page}
          currentSort={sort}
          isDescSort={isDesc}
          currentTab={tab}
        />
      )}
    </div>
  )
}
