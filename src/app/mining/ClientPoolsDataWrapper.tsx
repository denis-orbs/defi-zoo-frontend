'use client'

import BigNumber from 'bignumber.js'
import { useRouter } from 'next/navigation'
import React, { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAccount } from 'wagmi'

import MyMiningPositionsTable from '@/app/mining/MyMiningPositions'
import TotalRewards from '@/app/mining/TotalRewards'
import { PrimaryButton, TertiaryButton } from '@/components/buttons/Button'
import SearchInput from '@/components/input/SearchInput'
import Selection from '@/components/selection'
import { useTableParams } from '@/components/serverTable/useTableParams'
import CustomTooltip from '@/components/tooltip'
import { useProject } from '@/context/ProjectProvider'
import { useEcatexTracking, usePreMiningHarvestAll, useUserPreMiningData } from '@/state/preMining/hooks'

import MigrationBanner from './MigrationBanner'
import MiningTable from './MiningTable'

/* i18n
 *stakeLpTokensDescription
 */

export default function ClientPoolsDataWrapper({ initialPools }) {
  const { address } = useAccount()
  const { data: ecatexData } = useEcatexTracking(address)
  const router = useRouter()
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

  const { mutateAsync: harvestAllRewards, isPending: isHarvesting } = usePreMiningHarvestAll()

  const totalPendingRewards = React.useMemo(() => {
    if (!preMiningPools) return new BigNumber(0)
    return preMiningPools.reduce((total, pool) => total.plus(pool.account?.earnings || 0), new BigNumber(0))
  }, [preMiningPools])

  const hasPendingRewards = totalPendingRewards.gt(0)

  // Handle harvest all rewards
  const handleHarvestAll = useCallback(async () => {
    if (!preMiningPools || !hasPendingRewards) return

    try {
      await harvestAllRewards({ pools: preMiningPools })
    } catch (error) {
      console.error('Failed to harvest rewards:', error)
    }
  }, [preMiningPools, hasPendingRewards, harvestAllRewards])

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
  const { t } = useTranslation()

  return (
    <div className='flex flex-col gap-4'>
      <div className='flex flex-col gap-8'>
        <div className='flex flex-col gap-2'>
          <h1 className='text-4xl font-bold text-neutral-100 md:text-5xl'>Pre-Mining</h1>
          <p className='max-w-3xl text-neutral-300'>
            {t('stakeLpTokensDescription', {
              token: currentProject.token.symbol,
              title: currentProject.title,
              oToken: currentProject.oToken.symbol,
              veNft: currentProject.veNft.symbol,
            })}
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
          {ecatexData?.locked && (
            <CustomTooltip id='claim-tooltip' place='top'>
              <p className='text-xs'>Claiming coming soon...</p>
            </CustomTooltip>
          )}
          <PrimaryButton
            // TODO: Remove this once we have the ability to harvest rewards
            // disabled={ecatexData?.locked || !hasPendingRewards || isHarvesting}
            disabled
            className='max-h-8 w-full sm:max-h-10 sm:w-auto'
            data-tooltip-id='claim-tooltip'
            onClick={handleHarvestAll}
          >
            {isHarvesting ? 'Harvesting...' : 'Harvest Rewards'}
          </PrimaryButton>
          <TertiaryButton
            disabled
            className='max-h-8 w-full sm:max-h-10 sm:w-auto'
            onClick={() => router.push('/claim')}
          >
            Convert eCATX (Soon)
          </TertiaryButton>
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
          currentTab={tab}
        />
      )}
    </div>
  )
}
