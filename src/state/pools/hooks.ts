import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Address, maxUint256, parseUnits } from 'viem'
import { useAccount, useChainId } from 'wagmi'

import { useProject } from '@/context/ProjectProvider'
import usePrices from '@/hooks/usePrices'
import { useAssets } from '@/state/assets'
import { useApproveToken } from '@/state/assets/hooks'
import { checkTokenAllowance } from '@/state/assets/queries'

import { claimAllGaugeRewards, claimGaugeRewards, stakeInGauge, unstakeFromGauge } from './mutations'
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

export function useProjectPools() {
  const { data: pools, ...rest } = usePools()
  const { currentProject } = useProject()
  return {
    ...rest,
    data:
      pools
        ?.filter(
          pool =>
            (pool.token0.address.toLowerCase() === currentProject.token.address.toLowerCase() ||
              pool.token1.address.toLowerCase() === currentProject.token.address.toLowerCase()) &&
            pool.gauge.tvl.gt(10000),
        )
        .sort((a: Pool, b: Pool) => b.gauge.tvl?.minus(a.gauge.tvl).toNumber())
        .slice(0, 5) ?? [],
  }
}

/**
 * Hook to claim rewards from a single gauge
 * @returns Mutation for claiming gauge rewards
 */
export function useClaimGaugeRewards() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ gaugeAddress }: { gaugeAddress: Address }) => {
      try {
        const receipt = await claimGaugeRewards({ gaugeAddress })
        return receipt
      } catch (error) {
        console.error('Error claiming gauge rewards:', error)
        throw error
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['pairs'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
    },
  })
}

/**
 * Hook to claim rewards from multiple gauges in a single transaction
 * @returns Mutation for claiming all gauge rewards
 */
export function useClaimAllGaugeRewards() {
  const queryClient = useQueryClient()
  const chainId = useChainId()

  return useMutation({
    mutationFn: async ({ gaugeAddresses }: { gaugeAddresses: Address[] }) => {
      if (!chainId) throw new Error('Missing chainId')

      try {
        const receipt = await claimAllGaugeRewards({
          gaugeAddresses,
          chainId,
        })
        return receipt
      } catch (error) {
        console.error('Error claiming all gauge rewards:', error)
        throw error
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['pairs'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
    },
  })
}

/**
 * Hook to stake LP tokens in a gauge
 * Handles token approval if needed
 */
export function useGaugeStake() {
  const queryClient = useQueryClient()
  const { address: account } = useAccount()
  const { mutateAsync: approve } = useApproveToken()

  return useMutation({
    mutationFn: async ({ pool, amount }: { pool: Pool; amount: string | number }) => {
      if (!account) throw new Error('No account connected')

      const amountWei = parseUnits(amount.toString(), 18).toString()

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
          amount: maxUint256.toString(),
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pools'] })
      queryClient.invalidateQueries({ queryKey: ['pairs'] })
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
    },
  })
}

/**
 * Hook to unstake LP tokens from a gauge
 * Optionally harvests rewards when unstaking all tokens
 */
export function useGaugeUnstake() {
  const queryClient = useQueryClient()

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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['pools'] })
      queryClient.invalidateQueries({ queryKey: ['pairs'] })
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['allRewards'] })
    },
  })
}
