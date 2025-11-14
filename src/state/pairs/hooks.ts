import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAccount, useChainId } from 'wagmi'

import { PoolType } from '@/constant'
import { useAssets } from '@/state/assets'
import { usePools } from '@/state/pools'
import { Manager, Pool } from '@/state/pools/types'

import { claimFeeRewards } from './mutations'
import { buildPairs, fetchPairs, synthesizeBasePairsFromPools } from './queries'
import { BasePair, Pair } from './types'

export function usePairs({ initialPairs, initialPools }: { initialPairs?: Pair[]; initialPools?: Pool[] } = {}) {
  const chainId = useChainId()
  const { data: assets = [] } = useAssets()
  const { data: pools } = usePools({ initialPools })

  // Base pairs: stays fresh for 10 minutes
  const { data: basePairs, isLoading: isBaseLoading } = useQuery<BasePair[], Error>({
    queryKey: ['basePairs', chainId],
    queryFn: async () => {
      try {
        const fetched = await fetchPairs({ chainId, assets })
        // If endpoint is available but returns empty, synthesize from pools
        if (!fetched || fetched.length === 0) {
          return synthesizeBasePairsFromPools({ pools: pools || [], assets }) as BasePair[]
        }
        return fetched
      } catch {
        // Fallback: synthesize from pools if topPairs are unavailable
        return synthesizeBasePairsFromPools({ pools: pools || [], assets }) as BasePair[]
      }
    },
    enabled: Boolean(chainId && assets.length > 0),
    refetchInterval: 60_000, // 1 minute
    refetchOnWindowFocus: true,
    refetchOnMount: true,
    placeholderData: prev => {
      if (prev) return prev
      return initialPairs
    },
  })

  // Enriched pairs with additional data
  const { data: enrichedPairs, isLoading: isEnrichLoading } = useQuery<Pair[], Error>({
    queryKey: ['pairs', chainId, 'enriched', pools],
    queryFn: () => {
      const synthesized = synthesizeBasePairsFromPools({ pools: pools || [], assets }) as BasePair[]
      const baseForBuild =
        (basePairs && basePairs.length > 0
          ? basePairs
          : initialPairs && initialPairs.length > 0
            ? (initialPairs as unknown as BasePair[])
            : synthesized) || []
      return buildPairs({
        basePairs: baseForBuild as BasePair[],
        assets,
        pools,
        chainId,
      })
    },
    enabled: Boolean(assets.length > 0 && pools.length > 0),
    placeholderData: prev => {
      if (prev) return prev
      return initialPairs
    },
    refetchInterval: 60_000, // 1 minute
  })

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
    data: pairs?.filter(pair => pair.isFusion || pair.type === PoolType.INTEGRAL) ?? [],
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
    mutationFn: async ({ pair }: { pair: Pool }) => {
      if (!account) throw new Error('No account connected')

      try {
        const receipt = await claimFeeRewards({
          pairAddress: pair.address,
          symbol: pair.symbol,
          title: pair.title,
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
