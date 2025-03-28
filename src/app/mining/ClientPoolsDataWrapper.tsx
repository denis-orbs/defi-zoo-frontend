'use client'

import React, { useCallback, useState } from 'react'

import Countdown from '@/app/mining/Countdown'
import MyMiningPositionsTable from '@/app/mining/MyMiningPositions'
import SearchInput from '@/components/input/SearchInput'
import Selection from '@/components/selection'
import { useTableParams } from '@/components/serverTable/useTableParams'
import { useProject } from '@/context/ProjectProvider'
import { useUserPreMiningData } from '@/state/preMining/hooks'

import MiningTable from './MiningTable'

export default function ClientPoolsDataWrapper({ initialPools }) {
  // Use the hook to handle all table params
  const { page, sort, isDesc, tab, search, setTab, setSearch } = useTableParams({
    defaultSort: 'multiplier',
    defaultTab: 'pools',
  })

  // Local state - just for React's controlled inputs
  const [searchText, setSearchText] = useState(search)

  // Handle search input changes with debounce
  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchText(value) // Update local state immediately for UI
      setSearch(value) // Update URL params
    },
    [setSearch],
  )

  // Fetch pre-mining data on the client
  const { data: preMiningPools } = useUserPreMiningData({ initialPools })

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
      <Countdown targetDate={Date.parse('2025-03-31T18:00:00Z')} title='Starts in' />
      <div className='flex flex-col items-center justify-between gap-4 lg:flex-row'>
        <div className='flex w-full flex-col gap-4 lg:w-auto lg:flex-row lg:gap-2'>
          <SearchInput
            className='w-full lg:w-[220px]'
            val={searchText}
            setVal={handleSearchChange}
            onClear={() => handleSearchChange('')}
            placeholder='Search pools'
          />
        </div>
        <div className='flex items-center justify-end'>
          <Selection className='w-[250px]' data={viewSelections} isFull />
        </div>
      </div>

      {tab === 'pools' ? (
        <MiningTable
          pools={preMiningPools}
          searchText={search}
          currentPage={page}
          currentSort={sort}
          isDescSort={isDesc}
          currentTab={tab}
        />
      ) : (
        <MyMiningPositionsTable
          pools={preMiningPools}
          searchText={search}
          currentPage={page}
          currentSort={sort}
          isDescSort={isDesc}
          isInactive={false}
          currentTab={tab}
        />
      )}
    </div>
  )
}
