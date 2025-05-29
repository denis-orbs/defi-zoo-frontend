'use client'

import React, { useCallback, useState } from 'react'

import MyMiningPositionsTable from '@/app/mining/MyMiningPositions'
import TotalRewards from '@/app/mining/TotalRewards'
import SearchInput from '@/components/input/SearchInput'
import Selection from '@/components/selection'
import { useTableParams } from '@/components/serverTable/useTableParams'
import { useProject } from '@/context/ProjectProvider'
import { useUserPreMiningData } from '@/state/preMining/hooks'

import MigrationBanner from './MigrationBanner'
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
            launch. Rewards are distributed at TGE and can be redeemed for a mix of {currentProject.oToken.symbol} and{' '}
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
        </div>
        <div className='flex w-full flex-col items-center gap-3 sm:flex-row sm:justify-end'>
          <TotalRewards />
          <Selection className='w-full max-w-[350px] sm:max-w-[250px]' data={viewSelections} isFull />
        </div>
      </div>

      <MigrationBanner />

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
