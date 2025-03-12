'use client'

import React from 'react'

import { useUserPreMiningData } from '@/state/preMining/hooks'

import ServerPoolsTable from './ServerPoolsTable'

export default function ClientPoolsDataWrapper({ initialPools, currentSort, currentPage = 1, translations = {} }) {
  // Fetch pre-mining data on the client
  const { data: preMiningPools } = useUserPreMiningData()

  // Merge server-side pools with client-side pre-mining data
  const enrichedPools = React.useMemo(() => {
    if (!initialPools) return initialPools

    return initialPools.map(pool => {
      // Find matching pre-mining pool data
      const preMiningPool = preMiningPools?.find(p => p.address === pool.address)

      return {
        ...pool,
        // Add pre-mining specific fields with loading state
        allocPoint: preMiningPool?.allocPoint ?? null,
        totalStaked: preMiningPool?.totalStaked ?? null,
        // Add user-specific data with loading state
        userStaked: preMiningPool?.account?.staked0 ?? null,
        pendingRewards: preMiningPool?.account?.earnedUsd ?? null,
      }
    })
  }, [initialPools, preMiningPools])

  return (
    <ServerPoolsTable
      pools={enrichedPools}
      currentSort={currentSort}
      currentPage={currentPage}
      translations={translations}
    />
  )
}
