import { useQuery } from '@tanstack/react-query'
import { useAccount, useChainId } from 'wagmi'

import usePrices from '@/hooks/usePrices'
import { useAssets } from '@/state/assets'

import { enrichPoolsWithGaugeData, fetchPools, fetchUserPoolData } from './queries'
import { Pool } from './types'

export function usePools() {
  const chainId = useChainId()
  const { address } = useAccount()
  const { data: assets } = useAssets()
  const prices = usePrices()

  // Base pools: stays fresh for 10 minutes
  // - No auto-refetch during this time
  // - After 10 mins, will refetch on remount/refocus
  const { data: enrichedPools, isLoading: isBaseLoading } = useQuery<Pool[], Error>({
    queryKey: ['pools', chainId],
    queryFn: async () => {
      const pools = await fetchPools({ chainId, assets })
      return enrichPoolsWithGaugeData(pools, assets)
    },
    enabled: !!assets,
    staleTime: 600_000,
  })

  // User data: stays fresh for 60 seconds
  // - No auto-refetch during this time
  // - After 60s, will refetch on remount/refocus
  const { data: finalPools, isLoading: isUserLoading } = useQuery<Pool[], Error>({
    queryKey: ['pools', chainId, 'user', address],
    queryFn: () =>
      fetchUserPoolData({
        chainId,
        address: address!,
        pools: enrichedPools || [],
        prices,
      }),
    enabled: !!address && !!enrichedPools?.length && !isBaseLoading,
    placeholderData: enrichedPools,
    staleTime: 60_000,
  })

  return {
    data: finalPools ?? [],
    isLoading: address ? isUserLoading : isBaseLoading,
  }
}

// Filtered views
export function useGauges() {
  const { data: pools, ...rest } = usePools()
  return {
    ...rest,
    data: pools?.filter(pool => pool.gauge.isAlive) ?? [],
  }
}

export function useFusions() {
  const { data: pools, ...rest } = usePools()
  return {
    ...rest,
    data: pools?.filter(pool => pool.isFusion) ?? [],
  }
}

export function useConstantProducts() {
  const { data: pools, ...rest } = usePools()
  return {
    ...rest,
    data: pools?.filter(pool => !pool.isFusion) ?? [],
  }
}
