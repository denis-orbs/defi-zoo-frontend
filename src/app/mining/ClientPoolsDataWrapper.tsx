'use client'

import React from 'react'

import { usePreMiningPools, useUserPreMiningData } from '@/state/preMining/hooks'

import ServerPoolsTable from './ServerPoolsTable'

export default function ClientPoolsDataWrapper({ initialPools, currentSort, currentPage = 1, translations = {} }) {
  // Keep track of initial render to avoid replacing server data
  const [isInitialRender, setIsInitialRender] = React.useState(true)

  // Fetch pre-mining data on the client
  const { data: preMiningPools, isLoading: isPreMiningLoading } = usePreMiningPools()
  const { data: userPreMiningData, isLoading: isUserDataLoading } = useUserPreMiningData()

  // Merge server-side pools with client-side pre-mining data
  const enrichedPools = React.useMemo(() => {
    // On initial render, use the server data as-is
    if (isInitialRender) return initialPools

    // Only enhance with client data after initial render
    if (!initialPools || isPreMiningLoading) return initialPools

    return initialPools.map(pool => {
      // Find matching pre-mining pool data
      const preMiningPool = preMiningPools?.find(p => p.address === pool.address)
      const userPool = userPreMiningData?.find(p => p.address === pool.address)

      // Merge data, preserving server values and adding client data
      return {
        ...pool,
        // Add pre-mining specific fields
        allocPoint: preMiningPool?.allocPoint || pool.allocPoint,
        totalStaked: preMiningPool?.totalStaked || pool.totalStaked,
        // Add user-specific data
        userStaked: userPool?.account.staked0,
        pendingRewards: userPool?.account.earnedUsd,
      }
    })
  }, [initialPools, preMiningPools, userPreMiningData, isPreMiningLoading, isInitialRender])

  // After hydration, mark as no longer initial render
  React.useEffect(() => {
    if (isInitialRender) {
      // Use requestIdleCallback or setTimeout to defer this update
      // until after the initial render is complete
      const timer = setTimeout(() => {
        setIsInitialRender(false)
      }, 0)
      return () => clearTimeout(timer)
    }
  }, [isInitialRender])

  return (
    <ServerPoolsTable
      pools={enrichedPools}
      currentSort={currentSort}
      currentPage={currentPage}
      translations={translations}
      isUserDataLoading={isUserDataLoading}
    />
  )
}
