import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAccount, useChainId } from 'wagmi'

import { useAssets } from '@/state/assets'
import { usePools } from '@/state/pools'
import { Manager, Pool } from '@/state/pools/types'

import { claimFeeRewards } from './mutations'
import { buildPairs, fetchPairs } from './queries'
import { BasePair, Pair } from './types'

export function usePairs({ initialPairs, initialPools }: { initialPairs?: Pair[]; initialPools?: Pool[] } = {}) {
  const chainId = useChainId()
  const { data: assets = [] } = useAssets()
  const { data: pools } = usePools({ initialPools })

  console.log('initialPairs', initialPairs)
  console.log('initialPools', initialPools)
  console.log('BASE POOLS', pools)
  console.log('assets', assets)

  // Base pairs: stays fresh for 10 minutes
  const { data: basePairs, isLoading: isBaseLoading } = useQuery<BasePair[], Error>({
    queryKey: ['basePairs', chainId],
    queryFn: () => fetchPairs({ chainId, assets }),
    enabled: Boolean(chainId && assets.length > 0),
    refetchInterval: 60_000, // 1 minute
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    placeholderData: prev => {
      if (prev) return prev
      return initialPairs
    },
  })

  console.log('BASE PAIRS', basePairs)

  // Enriched pairs with additional data
  const { data: enrichedPairs, isLoading: isEnrichLoading } = useQuery<Pair[], Error>({
    queryKey: ['pairs', chainId, 'enriched', pools],
    queryFn: () =>
      buildPairs({
        basePairs: basePairs || initialPairs || [],
        assets,
        pools,
        chainId,
      }),
    enabled: Boolean((basePairs?.length > 0 || initialPairs?.length > 0) && assets.length > 0 && pools.length > 0),
    placeholderData: prev => {
      if (prev) return prev
      return initialPairs
    },
    refetchInterval: 60_000, // 1 minute
  })

  console.log('ENIRCHED PAIRS', enrichedPairs)

  console.log('LENGTH initialPairs')
  console.log(initialPairs?.length)

  return {
    data: enrichedPairs ?? initialPairs ?? [],
    isLoading: isBaseLoading || isEnrichLoading,
  }
}

// Filtered views
export function useFusionPairs() {
  const { data: pairs, ...rest } = usePairs()
  return {
    ...rest,
    data: pairs?.filter(pair => pair.isFusion) ?? [],
  }
}

export function useStablePairs() {
  const { data: pairs, ...rest } = usePairs()
  return {
    ...rest,
    data: pairs?.filter(pair => pair.isStable) ?? [],
  }
}

export function useIchiPairs() {
  const { data: pairs, ...rest } = usePairs()
  return {
    ...rest,
    data: pairs?.flatMap(pair => pair.subpools.filter(pool => pool.manager === Manager.ICHI)) ?? [],
  }
}

/**
 * Hook to claim fee rewards from a pair
 * @returns Mutation for claiming fee rewards
 */
export function useClaimFees() {
  const queryClient = useQueryClient()
  const { address: account } = useAccount()

  return useMutation({
    mutationFn: async ({ pair }: { pair: Pair }) => {
      if (!account) throw new Error('No account connected')

      try {
        const receipt = await claimFeeRewards({
          pairAddress: pair.address,
        })
        return receipt
      } catch (error) {
        console.error('Error claiming fees:', error)
        throw error
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pairs'] })
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
    },
  })
}
