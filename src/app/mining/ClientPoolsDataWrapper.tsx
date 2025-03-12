'use client'

import React, { useState } from 'react'

import Selection from '@/components/selection'
import { useUserPreMiningData } from '@/state/preMining/hooks'
import { PreMiningPool } from '@/state/preMining/types'

import MyMiningPositions from './MyMiningPositions'
import ServerPoolsTable from './ServerPoolsTable'

export default function ClientPoolsDataWrapper({ initialPools, currentSort, currentPage = 1, translations = {} }) {
  const [view, setView] = useState('pools')

  // Fetch pre-mining data on the client
  const { data: preMiningPools } = useUserPreMiningData({ initialPools })

  // Merge server-side pools with client-side pre-mining data
  const enrichedPools = React.useMemo(() => {
    if (!preMiningPools) return preMiningPools

    return preMiningPools.map(pool => {
      // Find matching pre-mining pool data
      const preMiningPool = preMiningPools?.find(p => p.address === pool.address)

      return {
        ...pool,
        ...preMiningPool,
        allocPoint: preMiningPool?.allocPoint ?? null,
        totalStaked: preMiningPool?.totalStaked ?? null,
        account: {
          stakedBalance: preMiningPool?.account?.stakedBalance ?? null,
          earnings: preMiningPool?.account?.earnings ?? null,
          stakedUsd: preMiningPool?.account?.stakedUsd ?? null,
        },
      }
    })
  }, [preMiningPools]) as PreMiningPool[]

  // View selection options
  const viewSelections = React.useMemo(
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

  // Filter pools to only show those with staked positions
  const stakedPools = React.useMemo(
    () => enrichedPools?.filter(pool => pool.account?.stakedBalance?.gt(0)) || [],
    [enrichedPools],
  )

  return (
    <div className='flex flex-col gap-4'>
      <div className='flex items-center justify-end'>
        <Selection className='w-[250px]' data={viewSelections} isFull />
      </div>

      {view === 'pools' ? (
        <ServerPoolsTable
          pools={enrichedPools}
          currentSort={currentSort}
          currentPage={currentPage}
          translations={translations}
        />
      ) : (
        <MyMiningPositions pools={stakedPools} isInactive={false} />
      )}
    </div>
  )
}
