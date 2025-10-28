/* eslint-disable import/no-cycle */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'
import { Address } from 'viem'
import { useAccount, useChainId } from 'wagmi'

import { PoolType } from '@/constant'
import { useUserPoints } from '@/hooks/usePoints'
import useWallet from '@/hooks/useWallet'
import { getAlm, safeParseUnits } from '@/lib/helper'
import { trackLiquidity, trackRewards } from '@/lib/tracking/tracking'
import { useApproveToken, useOptionsToken, useUserBalances } from '@/state/assets/hooks'
import { checkTokenAllowance } from '@/state/assets/queries'
import { useIntegralPositions } from '@/state/integral/positions/hooks'
import { useGetAllRewardsMerkl } from '@/state/merkl'

import { claimAllGaugeRewards, claimGaugeRewards, stakeInGauge, unstakeFromGauge } from './mutations'
import {
  enrichPoolsWithGaugeData,
  fetchPools,
  fetchUserIntegralPoolData,
  fetchUserPoolData,
  fetchVerifiedPools,
} from './queries'
import { Pool } from './types'
import { useIntegralPools } from '../integral/pools/hooks'

/**
 * Primary hook for fetching and managing pool data.
 * Implements a three-phase loading strategy:
 * 1. Quickly loads base pools from primary source
 * 2. Verifies pools against trusted source in background
 * 3. Enriches with user-specific data if an address is connected
 *
 * @returns {Object} Query object containing:
 * @returns {Pool[]} data - The current pools (verified if available, base otherwise)
 *
 * @example
 * ```tsx
 * const { data: pools, isLoading } = usePools()
 * if (isLoading) return <Loading />
 * return <PoolList pools={pools} />
 * ```
 */
export function usePools({ initialPools }: { initialPools?: Pool[] } = {}) {
  const chainId = useChainId()
  const { address } = useAccount()
  const { data: assets } = useUserBalances()
  // TODO: refactor as pools are currently returned by API too
  const { pools: integralPools } = useIntegralPools()
  const { positions } = useIntegralPositions()
  const { data: merklRewards } = useGetAllRewardsMerkl()
  const { data: userPoints } = useUserPoints(address || '', false, false)

  // Step 1: Quickly fetch base pools for fast initial load
  const basePoolsQuery = useQuery<Pool[], Error>({
    queryKey: ['basePools', chainId, assets],
    queryFn: async () => {
      const pools = await fetchPools({ chainId, assets })
      return enrichPoolsWithGaugeData(pools, assets, merklRewards)
    },
    enabled: Boolean(chainId && assets?.length > 0),
    placeholderData: prev => prev || initialPools,
    refetchInterval: 60_000, // refetch every 1 minute
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
  })

  const basePoolsIsLoading = basePoolsQuery.isLoading || basePoolsQuery.isFetching || basePoolsQuery.isRefetching

  // Step 2: Verify pools against trusted source in background
  const verifiedPoolsQuery = useQuery({
    queryKey: ['verifiedPools', chainId, basePoolsQuery?.data?.length],
    queryFn: () =>
      fetchVerifiedPools({
        chainId,
        basePools: basePoolsQuery.data ?? [],
      }),
    placeholderData: prev => prev || { pools: initialPools, hasChanges: false },
    enabled: !!basePoolsQuery.data && !basePoolsIsLoading,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
  })

  const hasChanges = verifiedPoolsQuery.data?.hasChanges
  const poolData = hasChanges ? verifiedPoolsQuery.data?.pools : basePoolsQuery.data

  // Use verified pools if available, otherwise use base pools
  const currentPools = poolData ?? initialPools ?? []
  // Step 3: Add user-specific data if wallet is connected
  const userPoolsQuery = useQuery<Pool[], Error>({
    queryKey: [
      'pools',
      chainId,
      'user',
      address,
      currentPools
        .map(p => p.address)
        .sort()
        .join(','),
      userPoints?.breakdownByCampaign ? 'has-points' : 'no-points',
    ],
    queryFn: () =>
      fetchUserPoolData({
        chainId,
        address: address!,
        pools: currentPools,
        assets: assets ?? [],
        userPoints,
      }),
    enabled: !!address && currentPools.length > 0 && !!assets,
    placeholderData: prev => prev || initialPools,
    refetchInterval: 60_000, // refetch every 1 minute
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
  })

  const mappedPools = userPoolsQuery.data ?? currentPools

  const userIntegralPoolsQuery = useQuery<Pool[], Error>({
    queryKey: ['userIntegralPools', chainId, address, integralPools?.map(p => p.id).join(',')],
    queryFn: () => {
      const mappedIntegralPools = integralPools.map(pool => {
        const pos = positions.filter(
          position => position.pool.toLowerCase() === pool.id.toLowerCase() && Number(position.liquidity) > 0,
        )
        return {
          ...pool,
          positions: pos,
        }
      })
      return fetchUserIntegralPoolData({
        integralPools: mappedIntegralPools,
        basePools: mappedPools,
      })
    },
    enabled: Boolean(integralPools) && userPoolsQuery.data?.length > 0,
    placeholderData: prev => prev || initialPools,
    refetchInterval: 60_000,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
  })

  // TODO: Are results properly merged here?
  const mergedPools = userIntegralPoolsQuery.data ?? mappedPools

  // Return full query object with the appropriate data
  return address ? { ...userPoolsQuery, data: mergedPools } : { ...basePoolsQuery, data: currentPools }
}

/**
 * Hook to fetch and manage active gauge pools.
 * Filters pools to only those with active gauges.
 *
 * @returns {Object} Query object containing:
 * @returns {Pool[]} data - Active gauge pools
 * @returns {boolean} isLoading - Loading state from base pools query
 */
export function useGauges() {
  const { data: pools, ...rest } = usePools()

  const filteredPools = useMemo(() => pools?.filter(pool => pool.gauge.isAlive) ?? [], [pools])

  return {
    ...rest,
    data: filteredPools,
  }
}

/**
 * Hook to fetch and manage fusion pools.
 * Filters pools to only those that are fusion pools.
 *
 * @returns {Object} Query object containing:
 * @returns {Pool[]} data - Fusion pools
 * @returns {boolean} isLoading - Loading state from base pools query
 */
export function useFusions() {
  const { data: pools, ...rest } = usePools()

  const filteredPools = useMemo(() => pools?.filter(pool => pool.isFusion) ?? [], [pools])

  return {
    ...rest,
    data: filteredPools,
  }
}

/**
 * Hook to fetch and manage fusion pools.
 * Filters pools to only those that are fusion pools.
 *
 * @returns {Object} Query object containing:
 * @returns {Pool[]} data - Fusion pools
 * @returns {boolean} isLoading - Loading state from base pools query
 */
export function useFormattedIntegralPools() {
  const { data: pools, ...rest } = usePools()

  const filteredPools = useMemo(() => pools?.filter(pool => pool.type === PoolType.INTEGRAL) ?? [], [pools])

  return {
    ...rest,
    data: filteredPools,
  }
}

/**
 * Hook to fetch and manage constant product pools.
 * Filters pools to only those that are constant product pools.
 *
 * @returns {Object} Query object containing:
 * @returns {Pool[]} data - Constant product pools
 * @returns {boolean} isLoading - Loading state from base pools query
 */
export function useConstantProducts() {
  const { data: pools, ...rest } = usePools()
  return {
    ...rest,
    data: pools?.filter(pool => !pool.isFusion) ?? [],
  }
}

/**
 * Hook to fetch and manage promoted pools.
 *
 * @returns {Object} Query object containing:
 * @returns {Pool[]} data - Top 5 project pools by TVL
 * @returns {boolean} isLoading - Loading state from base pools query
 */
export function usePromotedPools({ initialPools }: { initialPools?: Pool[] } = {}) {
  const { data: pools, ...rest } = usePools({ initialPools })
  return {
    ...rest,
    data: pools?.filter(pool => pool?.promoted)?.slice(0, 5) ?? [],
  }
}

/**
 * Lightweight selector for a pools-layer Pool by id.
 */
export function usePoolById(poolId: Address | undefined) {
  const { data: pools } = usePools()
  return useMemo(() => {
    if (!poolId) return null
    return pools.find(p => p.address.toLowerCase() === poolId.toLowerCase()) || null
  }, [pools, poolId])
}

/**
 * Hook to claim rewards from a single gauge.
 * Invalidates relevant queries after successful claim.
 *
 * @returns {Object} Mutation object for claiming gauge rewards
 */
export function useClaimGaugeRewards() {
  const queryClient = useQueryClient()
  const { address: account, chainId } = useAccount()

  return useMutation({
    mutationFn: async ({
      gaugeAddress,
      tokens,
      // eslint-disable-next-line unused-imports/no-unused-vars
      amountUSD,
      // eslint-disable-next-line unused-imports/no-unused-vars
      amount,
    }: {
      gaugeAddress: Address
      tokens?: Address[]
      amountUSD?: string
      amount?: string
    }) => {
      try {
        const receipt = await claimGaugeRewards({ gaugeAddress, tokens, account, chainId })
        return receipt
      } catch (error) {
        console.error('Error claiming gauge rewards:', error)
        throw error
      }
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['pairs'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
      trackRewards({
        harvest: true,
        walletAddress: account,
        amountUSD: variables.amountUSD,
        optionAmount: variables.amount,
        pool: variables.gaugeAddress,
      })
    },
  })
}

/**
 * Hook to claim rewards from multiple gauges in a single transaction.
 * Invalidates relevant queries after successful claim.
 *
 * @returns {Object} Mutation object for claiming all gauge rewards
 */
export function useClaimAllGaugeRewards() {
  const queryClient = useQueryClient()
  const { account, chainId } = useWallet()
  const { data: optionToken } = useOptionsToken()

  return useMutation({
    // eslint-disable-next-line unused-imports/no-unused-vars
    mutationFn: async ({
      gaugeAddresses,
      extraRewardTokensByGauge = {},
      amount: _amount,
    }: {
      gaugeAddresses: Address[]
      extraRewardTokensByGauge?: Record<Address, Address[]>
      amount?: string
    }) => {
      if (!chainId) throw new Error('Missing chainId')

      try {
        const receipt = await claimAllGaugeRewards({
          gaugeAddresses,
          tokensByGauge: extraRewardTokensByGauge,
          chainId,
        })
        return receipt
      } catch (error) {
        console.error('Error claiming all gauge rewards:', error)
        throw error
      }
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['pairs'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
      trackRewards({
        harvestAll: true,
        walletAddress: account,
        amountUSD: Number(variables.amount) * (optionToken?.price ?? 0),
        optionAmount: variables.amount,
      })
    },
  })
}

/**
 * Hook to stake LP tokens in a gauge.
 * Handles token approval if needed and invalidates relevant queries after successful stake.
 *
 * @returns {Object} Mutation object for staking in gauge
 */
export function useGaugeStake() {
  const queryClient = useQueryClient()
  const { address: account } = useAccount()
  const { mutateAsync: approve } = useApproveToken()

  return useMutation({
    mutationFn: async ({ pool, amount }: { pool: Pool; amount: string | number }) => {
      if (!account) throw new Error('No account connected')
      const amountWei = safeParseUnits(amount, 18)
      // Check allowance first
      const hasAllowance = await checkTokenAllowance({
        tokenAddress: pool.address,
        owner: account,
        spender: pool.gauge.address,
        amount: amountWei,
      })

      // Approve if needed
      if (!hasAllowance) {
        await approve({
          tokenAddress: pool.address,
          spender: pool.gauge.address,
          amount: amountWei,
          symbol: pool.symbol,
        })
      }

      // Stake LP tokens
      const receipt = await stakeInGauge({
        gaugeAddress: pool.gauge.address,
        amountWei,
      })

      return receipt
    },
    onMutate: variables => {
      const depositToken = variables.pool.allowed0 ? variables.pool.token0 : variables.pool.token1
      return { depositToken }
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['pools'] })
      queryClient.invalidateQueries({ queryKey: ['pairs'] })
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      trackLiquidity({
        walletAddress: account as string,
        amount: variables.amount,
        currency: variables.pool.symbol,
        pool: variables.pool.symbol,
        contractAddress: variables.pool.gauge.address,
        alm: getAlm(variables.pool),
        strategy: variables.pool.type,
        amountUSD: variables.pool.lpPrice * Number(variables.amount),
      })
    },
  })
}

/**
 * Hook to unstake LP tokens from a gauge.
 * Optionally harvests rewards when unstaking all tokens.
 * Invalidates relevant queries after successful unstake.
 *
 * @returns {Object} Mutation object for unstaking from gauge
 */
export function useGaugeUnstake() {
  const queryClient = useQueryClient()
  const { address: account } = useAccount()

  return useMutation({
    mutationFn: async ({ pool, amount }: { pool: Pool; amount: number }) => {
      if (!pool.account) throw new Error('No account data')

      const shouldHarvest = !pool.account.earnedUsd.isZero() && pool.account?.gaugeBalance.eq(amount)

      const receipt = await unstakeFromGauge({
        gaugeAddress: pool.gauge.address,
        amount,
        shouldHarvest,
      })

      return receipt
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['pools'] })
      queryClient.invalidateQueries({ queryKey: ['pairs'] })
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['allRewards'] })
      trackLiquidity({
        unstake: true,
        walletAddress: account as string,
        amount: variables.amount,
        currency: variables.pool.symbol,
        pool: variables.pool.symbol,
        contractAddress: variables.pool.gauge.address,
        alm: getAlm(variables.pool),
        strategy: variables.pool.type,
        amountUSD: variables.pool.lpPrice * Number(variables.amount),
      })
    },
  })
}
