'use client'

import React, { useCallback, useMemo, useState } from 'react'

import PoolsTable from '@/app/pools/PoolsTable'
import Dropdown from '@/components/dropdown'
import SearchInput from '@/components/input/SearchInput'
import Selection from '@/components/selection'
import { useTableParams } from '@/components/serverTable/useTableParams'
import Toggle from '@/components/toggle'
import { useProject } from '@/context/ProjectProvider'
import { usePairs } from '@/state/pairs'
import { Manager } from '@/state/pools/types' // Import Manager enum

import MyPoolsPositionsTable from './MyPoolsPositionsTable'

// Define pool types enum
enum PoolType {
  ALL = 'All',
  CONCENTRATED = 'Conc Liquidity',
  STABLE = 'Stable',
  CLASSIC = 'Classic',
}

// Define strategies enum
enum Strategy {
  ALL = 'All',
  GAMMA = 'Gamma',
  DEFIEDGE = 'Defiedge',
  ICHI = 'Ichi',
}

export default function ClientPoolsDataWrapper({ initialPairs, initialPools }) {
  // Use the hook to handle table params (without poolType and strategy)
  const { page, sort, isDesc, tab, search, setTab, setSearch } = useTableParams({
    defaultSort: 'liquidity',
    defaultTab: 'pools',
  })

  // Move poolType and strategy to local state
  const [poolType, setPoolType] = useState(PoolType.ALL)
  const [strategy, setStrategy] = useState(Strategy.ALL)

  console.log('LENGTH initialPairs')
  console.log(initialPairs?.length)

  const { data: pairs } = usePairs({ initialPairs, initialPools })

  console.log('LENGTH pairs')
  console.log(pairs)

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

  // Filter pairs by active/inactive status, type, strategy and search
  const filteredPairs = useMemo(() => {
    if (!pairs) return []

    // First filter by active/inactive status
    let filtered = pairs.filter(pair => (isInactive ? pair?.highApr === 0 : pair?.highApr > 0))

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
  }, [pairs, isInactive, poolType, strategy, search])

  // Handle search input changes with debounce
  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchText(value) // Update local state immediately for UI
      setSearch(value) // Update URL params
    },
    [setSearch],
  )

  // Handle pool type filter changes
  const handlePoolTypeChange = useCallback(
    value => {
      setPoolType(value.label) // Update local state instead of URL params

      // Reset strategy if changing away from LSD pools
      if (value.label !== PoolType.CONCENTRATED) {
        setStrategy(Strategy.ALL)
      }
    },
    [setStrategy],
  )

  // View selection options
  const viewSelections = React.useMemo(
    () => [
      {
        label: 'Pools',
        active: tab === 'pools',
        onClickHandler: () => setTab('pools'),
      },
      {
        label: 'My Positions',
        active: tab === 'positions',
        onClickHandler: () => setTab('positions'),
      },
    ],
    [tab, setTab],
  )

  const { currentProject } = useProject()

  return (
    <div className='flex flex-col gap-4'>
      <div className='flex flex-col gap-8'>
        <div className='flex flex-col gap-2'>
          <h1 className='text-4xl font-bold text-neutral-100 md:text-5xl'>Pre-Mining</h1>
          <p className='max-w-3xl text-neutral-300'>
            Stake LP tokens to earn Early{currentProject.token.symbol}—your share of {currentProject.title} before
            launch. Rewards are distributed at TGE and can be redeemed for {currentProject.token.symbol} or{' '}
            {currentProject.veNft.symbol}.{' '}
            <a
              href={`${currentProject.socials.docs}/tokenomics/tokens/ecatx-pre-mining-token`}
              className='text-primary-500 hover:text-primary-400'
              target='_blank'
              rel='noopener noreferrer'
            >
              Learn More
            </a>
          </p>
        </div>
      </div>
      <div className='flex flex-col items-center justify-between gap-4 lg:flex-row'>
        <div className='flex w-full flex-col gap-4 lg:w-auto lg:flex-row lg:gap-2'>
          <SearchInput
            className='w-full lg:w-[220px]'
            val={searchText}
            setVal={handleSearchChange}
            onClear={() => handleSearchChange('')}
            placeholder='Search pools'
          />

          <Dropdown
            className='w-full lg:w-[220px]'
            data={Object.values(PoolType).map(item => ({
              label: item,
              value: item,
              width: 'w-full lg:w-[220px]',
            }))}
            selected={poolType}
            setSelected={handlePoolTypeChange}
            placeHolder='Choose Category'
          />

          {/* Show strategy selection only for LSD pools */}
          {poolType === PoolType.CONCENTRATED && <Selection data={strategySelections} isFull />}

          <Toggle
            className='flex items-center'
            checked={isInactive}
            onChange={() => setIsInactive(!isInactive)}
            toggleId='active'
            label={isInactive ? 'Inactive Pools' : 'Active Pools'}
          />
        </div>

        <div className='flex items-center justify-end'>
          <Selection className='w-[250px]' data={viewSelections} isFull />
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
        />
      ) : (
        <MyPoolsPositionsTable
          pairs={filteredPairs}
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
