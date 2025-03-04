import { useQuery } from '@tanstack/react-query'
import { useAccount, useChainId } from 'wagmi'

import { usePools } from '@/state/pools/hooks'

import { enrichPoolsWithPreMiningData } from './queries'

export function usePreMiningPools() {
  const chainId = useChainId()
  const { address } = useAccount()
  // Get base pools data from the pools hook
  const { data: pools, isLoading: isPoolsLoading } = usePools()

  // Fetch and manage pre-mining specific data
  const { data: preMiningPools, isLoading: isPreMiningLoading } = useQuery({
    // Unique key for this query, changes when chainId changes
    queryKey: ['preMiningPools', chainId],

    // Function to fetch pre-mining data and enrich it with pool information
    queryFn: () => enrichPoolsWithPreMiningData({ chainId, pools: pools || [] }),

    // Only run query when we have pools data and it's finished loading
    enabled: Boolean(pools) && !isPoolsLoading,

    // Use previous data while fetching new data to prevent UI flicker
    // This maintains the last successful result during subsequent fetches
    placeholderData: prev => prev,

    // Garbage collection time - how long to keep inactive data in cache
    // 0 means remove it immediately when query becomes inactive
    gcTime: 0,
  })

  return {
    data: preMiningPools,
    // Composite loading state:
    // - isPoolsLoading: true while base pools are loading
    // - isPreMiningLoading: true while pre-mining data is loading
    // - Boolean(address): true when wallet is connected (prevents premature data display)
    // This creates a smooth loading experience when transitioning states
    isLoading: isPoolsLoading || isPreMiningLoading || Boolean(address),
  }
}
