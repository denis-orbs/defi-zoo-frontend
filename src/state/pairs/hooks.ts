import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAccount, useChainId } from 'wagmi'

import { useAssets } from '@/state/assets'
import { usePools } from '@/state/pools'
import { Pool } from '@/state/pools/types'

import { claimFeeRewards } from './mutations'
import { buildPairs, fetchPairs } from './queries'
import { BasePair, Pair } from './types'

export function usePairs() {
  const chainId = useChainId()
  const { data: assets = [] } = useAssets()
  const { data: pools = [] } = usePools()

  // Base pairs: stays fresh for 10 minutes
  const { data: basePairs, isLoading: isBaseLoading } = useQuery<BasePair[], Error>({
    queryKey: ['pairs', chainId],
    queryFn: () => fetchPairs({ chainId, assets }),
    enabled: Boolean(chainId && assets.length > 0),
    placeholderData: old => old,
    staleTime: 600_000,
  })

  // Enriched pairs with additional data
  const { data: enrichedPairs, isLoading: isEnrichLoading } = useQuery<Pair[], Error>({
    queryKey: ['pairs', chainId, 'enriched', pools],
    queryFn: () =>
      buildPairs({
        basePairs: basePairs || [],
        assets,
        pools,
      }),
    enabled: Boolean(basePairs?.length > 0 && assets.length > 0 && pools.length > 0),
    staleTime: 60_000,
    placeholderData: old => old,
  })

  return {
    data: enrichedPairs ?? [],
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
    data:
      pairs?.flatMap(pair =>
        pair.subpools.filter(
          (subpool): subpool is Pool & { manager: string } =>
            'manager' in subpool && (subpool.manager as string).toLowerCase() === 'ichi',
        ),
      ) ?? [],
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
