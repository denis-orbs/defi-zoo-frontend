/* eslint-disable import/no-cycle */
import { Pool as CustomPool, Position } from '@cryptoalgebra/custom-pools-sdk'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Abi, Address, maxUint256, parseUnits } from 'viem'
import { useAccount, useChainId, useReadContracts } from 'wagmi'

import { CONTRACTS, NATIVE_CURRENCY } from '@/config'
import { CACHE_DURATION } from '@/config/integral/constants'
import { ZERO_ADDRESS } from '@/constant'
import { integralNonfungiblePositionManagerAbi } from '@/constant/abi'
import algebraPoolAbi from '@/constant/abi/integral/algebraPoolAbi'
import { useCustomPoolDeployerQuery } from '@/graphql/generated/graphql'
import { useCurrency } from '@/hooks/fusion/Tokens'
import { fetchPrice } from '@/lib/helper'
import { trackLiquidity } from '@/lib/tracking/tracking'
import { useApproveToken, useAssets, useWrapNativeToken } from '@/state/assets'
import { checkTokenAllowance } from '@/state/assets/queries'
import { mintPositionAlgebraIntegral } from '@/state/integral/pools/mutations'
import { useFormattedIntegralPools } from '@/state/pools'
import { Pool } from '@/state/pools/types'
import { writeAndWatchContract } from '@/state/transactions'

import { enrichIntegralPoolsData, fetchIntegralPool, fetchIntegralPoolFeeData, fetchIntegralPools } from './queries'
import { useClients } from '../graphql/useClients'
import { IntegralPool, IntegralPoolListItem } from '../types'

export const PoolState = {
  LOADING: 'LOADING',
  NOT_EXISTS: 'NOT_EXISTS',
  EXISTS: 'EXISTS',
  INVALID: 'INVALID',
} as const

export type PoolStateType = (typeof PoolState)[keyof typeof PoolState]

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
export function useIntegralSubgraphPool(poolId: Address | undefined) {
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
 * Hook to fetch single Integral pool by address
 */
export function useIntegralPool(poolId: Address | undefined) {
  const chainId = useChainId()
  const { data: integralPools } = useFormattedIntegralPools()
  // const integralPools = []

  const query = useQuery<Pool | null, Error>({
    queryKey: ['integralPool', poolId],
    queryFn: () => {
      if (!poolId) return null
      return integralPools.find(pool => pool.address.toLowerCase() === poolId.toLowerCase())
    },
    enabled: Boolean(chainId && poolId && integralPools.length > 0),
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

    // Sort pools with whitelist of sortable keys
    const ALLOWED_SORT_KEYS = ['tvlUSD', 'volume24USD', 'fees24USD', 'avgApr'] as const
    type AllowedSortKey = (typeof ALLOWED_SORT_KEYS)[number]
    function isAllowedSortKey(key: unknown): key is AllowedSortKey {
      return typeof key === 'string' && (ALLOWED_SORT_KEYS as readonly string[]).includes(key)
    }
    const safeSortBy: AllowedSortKey = isAllowedSortKey(sortBy) ? sortBy : 'tvlUSD'

    filtered.sort((a, b) => {
      const aValue = a[safeSortBy] as unknown as number
      const bValue = b[safeSortBy] as unknown as number
      if (sortDirection === 'asc') return aValue - bValue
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

export function usePool(address: Address | undefined, deployer?: Address): [PoolStateType, CustomPool | null] {
  const chainId = useChainId()
  const {
    data: poolReads,
    isPending: isPoolReadsPending,
    error: poolReadsError,
  } = useReadContracts({
    // cast as any to prevent deep type instantiation from large ABI
    // @ts-ignore
    contracts: [
      { abi: algebraPoolAbi as Abi, address, functionName: 'tickSpacing', chainId },
      { abi: algebraPoolAbi as Abi, address, functionName: 'globalState', chainId },
      { abi: algebraPoolAbi as Abi, address, functionName: 'liquidity', chainId },
      { abi: algebraPoolAbi as Abi, address, functionName: 'token0', chainId },
      { abi: algebraPoolAbi as Abi, address, functionName: 'token1', chainId },
    ] as unknown as any,
    allowFailure: true,
    query: { enabled: Boolean(address && chainId) },
  })

  const tickSpacingData =
    poolReads && poolReads[0] && poolReads[0].status === 'success'
      ? (poolReads[0].result as unknown as bigint)
      : undefined
  const globalStateData =
    poolReads && poolReads[1] && poolReads[1].status === 'success'
      ? (poolReads[1].result as unknown as readonly unknown[])
      : undefined
  const liquidityData =
    poolReads && poolReads[2] && poolReads[2].status === 'success'
      ? (poolReads[2].result as unknown as bigint)
      : undefined
  const token0Addr =
    poolReads && poolReads[3] && poolReads[3].status === 'success'
      ? (poolReads[3].result as unknown as Address)
      : undefined
  const token1Addr =
    poolReads && poolReads[4] && poolReads[4].status === 'success'
      ? (poolReads[4].result as unknown as Address)
      : undefined

  const { infoClient } = useClients()
  const {
    data: poolDeployer,
    loading: isPoolDeployerLoading,
    error: isPoolDeployerError,
  } = useCustomPoolDeployerQuery({
    variables: {
      poolId: address?.toLowerCase() || '',
    },
    client: infoClient,
  })
  const token0 = useCurrency(token0Addr)
  const token1 = useCurrency(token1Addr)

  const isContractsLoading = isPoolReadsPending || isPoolDeployerLoading
  const isTokensLoading = !token0 || !token1

  const isPoolError =
    poolReadsError ||
    (poolReads ? poolReads.some(r => r.status === 'failure') : false) ||
    isPoolDeployerError ||
    !address
  return useMemo(() => {
    if ((isContractsLoading || isTokensLoading) && !isPoolError) return [PoolState.LOADING, null]

    if (!tickSpacingData || !globalStateData || liquidityData === undefined) return [PoolState.NOT_EXISTS, null]

    if ((globalStateData as any)[0] === 0n || !token0 || !token1 || !poolDeployer?.pool) {
      return [PoolState.NOT_EXISTS, null]
    }

    try {
      return [
        PoolState.EXISTS,
        new CustomPool(
          token0.wrapped,
          token1.wrapped,
          (globalStateData as any)[2],
          (globalStateData as any)[0].toString(),
          poolDeployer?.pool?.deployer ?? deployer ?? ZERO_ADDRESS,
          Number(liquidityData),
          (globalStateData as any)[1],
          Number(tickSpacingData),
        ),
      ]
    } catch {
      return [PoolState.NOT_EXISTS, null]
    }
  }, [
    token0,
    token1,
    globalStateData,
    liquidityData,
    tickSpacingData,
    isContractsLoading,
    isTokensLoading,
    deployer,
    isPoolError,
    poolDeployer,
  ])
}

export function useAlgebraIntegralDeposit() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { address: account } = useAccount()
  const chainId = useChainId()
  const { mutateAsync: approve } = useApproveToken()
  const { mutateAsync: wrap } = useWrapNativeToken()
  const { data: baseAssets } = useAssets()

  return useMutation({
    mutationFn: async ({
      pool,
      amount0,
      amount1,
      amountToWrap,
      position,
      slippage,
      deadline,
      deployer,
    }: {
      pool: Pool
      amount0: string
      amount1: string
      amountToWrap?: string
      position: Position
      slippage: number
      deadline: number
      deployer: Address
    }) => {
      if (!account || !chainId) throw new Error(t('Missing account or chainId'))

      const { token0 } = pool
      const { token1 } = pool

      const amount0Wei = parseUnits(amount0, token0.decimals)
      const amount1Wei = parseUnits(amount1, token1.decimals)
      const amountToWrapWei = amountToWrap ? parseUnits(amountToWrap, NATIVE_CURRENCY[chainId].decimals) : undefined

      if (amountToWrapWei) {
        await wrap({ amountWei: amountToWrapWei, chainId })
      }

      const isToken0Approved = await checkTokenAllowance({
        tokenAddress: token0.address as Address,
        spender: CONTRACTS.algebraIntegralPositionManager[chainId],
        amount: amount0Wei.toString(),
        owner: account,
      })

      const isToken1Approved = await checkTokenAllowance({
        tokenAddress: token1.address as Address,
        spender: CONTRACTS.algebraIntegralPositionManager[chainId],
        amount: amount1Wei.toString(),
        owner: account,
      })

      if (!isToken0Approved) {
        await approve({
          tokenAddress: token0.address as Address,
          spender: CONTRACTS.algebraIntegralPositionManager[chainId],
          amount: maxUint256.toString(),
          symbol: token0.symbol,
        })
      }

      if (!isToken1Approved) {
        await approve({
          tokenAddress: token1.address as Address,
          spender: CONTRACTS.algebraIntegralPositionManager[chainId],
          amount: maxUint256.toString(),
          symbol: token1.symbol,
        })
      }

      return await mintPositionAlgebraIntegral({
        position,
        slippage,
        recipient: account,
        deadline,
        chainId,
        deployer,
      })
    },
    onMutate: variables => {
      const price0 = Number(fetchPrice(variables.pool.token0.address, baseAssets) ?? 0)
      const price1 = Number(fetchPrice(variables.pool.token1.address, baseAssets) ?? 0)
      const amountUSD = price0 * Number(variables.amount0) + price1 * Number(variables.amount1)
      return { amountUSD }
    },
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['integralPool', chainId] })
      queryClient.invalidateQueries({ queryKey: ['integralPools', chainId, account] })

      queryClient.invalidateQueries({
        queryKey: ['readContracts'],
      })

      trackLiquidity({
        add: true,
        walletAddress: account as string,
        amount0: variables.amount0,
        amount1: variables.amount1,
        currency: `${variables.position.pool.token0.symbol}/${variables.position.pool.token1.symbol}`,
        contractAddress: CONTRACTS.algebraIntegralPositionManager[chainId],
        pool: `${variables.pool.token0.symbol}/${variables.pool.token1.symbol}`,
        alm: 'Algebra Integral',
        strategy: 'Manual',
        amountUSD: context.amountUSD,
      })
    },
  })
}

export function useBasePoolMulticall() {
  const { t } = useTranslation()
  const chainId = useChainId()
  const queryClient = useQueryClient()
  const { address: account } = useAccount()

  return useMutation({
    mutationFn: async ({ calldata, value }: { calldata: string | string[]; value?: string }) => {
      if (!account || !chainId) throw new Error(t('Missing account or chainId'))

      return writeAndWatchContract({
        address: CONTRACTS.algebraIntegralPositionManager[chainId] as Address,
        abi: integralNonfungiblePositionManagerAbi,
        functionName: 'multicall',
        args: Array.isArray(calldata) ? [calldata] : [[calldata]],
        value: value ? BigInt(value) : undefined,
        title: 'Initialize Base Pool',
        description: 'Initializing Algebra Integral base pool',
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['basePool'] })
      queryClient.invalidateQueries({ queryKey: ['readContracts'] })
    },
  })
}
