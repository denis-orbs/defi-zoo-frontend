import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'
import { Address } from 'viem'
import { useAccount, useChainId } from 'wagmi'

import { CACHE_DURATION } from '@/config/integral/constants'

import { enrichIntegralPoolsData, fetchIntegralPool, fetchIntegralPoolFeeData, fetchIntegralPools } from './queries'
import { IntegralPool, IntegralPoolListItem } from '../types'

/**
 * Hook to fetch and manage Integral pools list
 * Implements caching and automatic refetching
 */
export function useIntegralPools() {
  const chainId = useChainId()
  const { address: account } = useAccount()

  const query = useQuery<IntegralPoolListItem[], Error>({
    queryKey: ['integralPools', chainId, account],
    queryFn: async () => {
      // Fetch pools from GraphQL
      const pools = await fetchIntegralPools({ chainId })

      // Enrich with APR and user data
      const enrichedPools = await enrichIntegralPoolsData({
        pools,
        chainId,
        account,
      })

      return enrichedPools
    },
    enabled: Boolean(chainId),
    staleTime: CACHE_DURATION.POOLS_LIST * 1000,
    refetchInterval: CACHE_DURATION.POOLS_LIST * 1000,
  })

  return {
    pools: query.data || [],
    loading: query.isLoading,
    error: query.error,
  }
}

/**
 * Hook to fetch single Integral pool by address
 */
export function useIntegralPool(poolId: Address | undefined) {
  const chainId = useChainId()

  const query = useQuery<IntegralPool | null, Error>({
    queryKey: ['integralPool', chainId, poolId],
    queryFn: async () => {
      if (!poolId) return null
      return fetchIntegralPool({ chainId, poolId })
    },
    enabled: Boolean(chainId && poolId),
    staleTime: CACHE_DURATION.POOL_DETAIL * 1000,
    refetchInterval: CACHE_DURATION.POOL_DETAIL * 1000,
  })

  return {
    pool: query.data || null,
    loading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  }
}

/**
 * Hook to fetch pool fee data for charts
 */
export function useIntegralPoolFeeData(poolId: Address | undefined) {
  const chainId = useChainId()

  const query = useQuery<{ date: number; feesUSD: number }[], Error>({
    queryKey: ['integralPoolFees', chainId, poolId],
    queryFn: async () => {
      if (!poolId) return []
      return fetchIntegralPoolFeeData({ chainId, poolId })
    },
    enabled: Boolean(chainId && poolId),
    staleTime: CACHE_DURATION.POOL_DETAIL * 1000,
  })

  return {
    feeData: query.data || [],
    loading: query.isLoading,
    error: query.error,
  }
}

/**
 * Hook to filter and sort pools based on criteria
 */
export function useFilteredIntegralPools({
  searchTerm = '',
  showOnlyMyPools = false,
  showOnlyFarming = false,
  sortBy = 'tvlUSD',
  sortDirection = 'desc',
}: {
  searchTerm?: string
  showOnlyMyPools?: boolean
  showOnlyFarming?: boolean
  sortBy?: keyof IntegralPoolListItem
  sortDirection?: 'asc' | 'desc'
} = {}) {
  const { pools, loading, error } = useIntegralPools()

  const filteredAndSortedPools = useMemo(() => {
    let filtered = [...pools]

    // Apply search filter
    if (searchTerm) {
      const search = searchTerm.toLowerCase()
      filtered = filtered.filter(pool => {
        const token0Symbol = pool.pair.token0.symbol?.toLowerCase() || ''
        const token1Symbol = pool.pair.token1.symbol?.toLowerCase() || ''
        const token0Name = pool.pair.token0.name?.toLowerCase() || ''
        const token1Name = pool.pair.token1.name?.toLowerCase() || ''

        return (
          token0Symbol.includes(search) ||
          token1Symbol.includes(search) ||
          token0Name.includes(search) ||
          token1Name.includes(search) ||
          pool.id.toLowerCase().includes(search)
        )
      })
    }

    // Apply "My Pools" filter
    if (showOnlyMyPools) {
      filtered = filtered.filter(pool => pool.isMyPool)
    }

    // Apply farming filter
    if (showOnlyFarming) {
      filtered = filtered.filter(pool => pool.hasActiveFarming)
    }

    // Sort pools
    filtered.sort((a, b) => {
      const aValue = a[sortBy] as number
      const bValue = b[sortBy] as number

      if (sortDirection === 'asc') {
        return aValue - bValue
      }
      return bValue - aValue
    })

    return filtered
  }, [pools, searchTerm, showOnlyMyPools, showOnlyFarming, sortBy, sortDirection])

  return {
    pools: filteredAndSortedPools,
    loading,
    error,
    totalPools: pools.length,
    filteredCount: filteredAndSortedPools.length,
  }
}

/**
 * Hook to get pool by token pair
 */
export function useIntegralPoolByTokens(token0: Address | undefined, token1: Address | undefined, fee?: number) {
  const { pools } = useIntegralPools()

  const pool = useMemo(() => {
    if (!token0 || !token1) return null

    return (
      pools.find(p => {
        const matchesTokens =
          (p.pair.token0.id.toLowerCase() === token0.toLowerCase() &&
            p.pair.token1.id.toLowerCase() === token1.toLowerCase()) ||
          (p.pair.token0.id.toLowerCase() === token1.toLowerCase() &&
            p.pair.token1.id.toLowerCase() === token0.toLowerCase())

        if (fee !== undefined) {
          return matchesTokens && p.fee === fee
        }

        return matchesTokens
      }) || null
    )
  }, [pools, token0, token1, fee])

  return pool
}

/**
 * Hook to prefetch pool data (for hover/preload)
 */
export function usePrefetchIntegralPool() {
  const queryClient = useQueryClient()
  const chainId = useChainId()

  const prefetchPool = async (poolId: Address) => {
    await queryClient.prefetchQuery({
      queryKey: ['integralPool', chainId, poolId],
      queryFn: () => fetchIntegralPool({ chainId, poolId }),
      staleTime: CACHE_DURATION.POOL_DETAIL * 1000,
    })
  }

  return prefetchPool
}
