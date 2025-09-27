/* eslint-disable import/no-cycle */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import BigNumber from 'bignumber.js'
import { useMemo } from 'react'
import { Address, parseUnits } from 'viem'
import { useAccount, useChainId } from 'wagmi'

import { CONTRACTS, serviceUrls } from '@/config'
import { getAlm } from '@/lib/helper'
import { trackLiquidity } from '@/lib/tracking/tracking'
import { useApproveToken } from '@/state/assets/hooks'
import { checkTokenAllowance } from '@/state/assets/queries'
import { usePools } from '@/state/pools/hooks'
import { startTransactionGroup } from '@/state/transactions/groups'

import {
  emergencyWithdrawFromPreMining,
  harvestFromPreMining,
  stakeInPreMining,
  unstakeFromPreMining,
} from './mutations'
import { enrichPoolsWithPreMiningData, fetchUserPreMiningData, fetchUserTotalPendingRewards } from './queries'
import { PreMiningPool } from './types'

/**
 * Creates a stable digest string to track changes in pool data
 *
 * This function solves two critical issues:
 *
 * 1. React Query dependency tracking - When using complex objects like pools
 *    directly in queryKey, we encounter serialization errors with BigInt values
 *    that can't be serialized as JSON (throws "Do not know how to serialize a BigInt").
 *
 * 2. Reactivity to content changes - Using just pools.length doesn't detect when
 *    pool data changes but length remains the same. This digest creates a string
 *    fingerprint that changes when:
 *      - Number of pools changes
 *      - Pool addresses change
 *      - User LP balances change
 *
 * This approach ensures queries re-run appropriately when underlying pool data
 * changes without serialization errors, while avoiding unnecessary re-fetches
 * when the data hasn't actually changed.
 *
 * @param pools - Array of pool objects to create a digest from
 * @returns A string digest that uniquely represents the current pool state
 */
function createPoolsDigest(pools: PreMiningPool[] | any[]): string {
  if (!pools?.length) return 'empty'
  // Create a digest string that changes when relevant pool data changes
  // Add array length to the digest for additional reactivity
  return `length:${pools.length}|${pools.map(pool => `${pool.address}:${pool.account?.lpBalance.toString()}`).join('|')}`
}

export function usePreMiningPools() {
  const chainId = useChainId()
  // Get base pools data from the pools hook
  const { data: pools, isLoading: isPoolsLoading } = usePools()

  // Create a digest of the pools that will change when pool data changes
  const poolsDigest = useMemo(() => createPoolsDigest(pools), [pools])

  // Fetch and manage pre-mining specific data
  const { data: preMiningPools, isLoading: isPreMiningLoading } = useQuery({
    // Use the digest in the query key
    queryKey: ['basePreMiningPools', 'userBalances', chainId, poolsDigest],

    // Function to fetch pre-mining data and enrich it with pool information
    queryFn: () => enrichPoolsWithPreMiningData({ chainId, pools: pools || [] }),

    // Only run query when we have pools data and it's finished loading
    enabled: Boolean(pools) && !isPoolsLoading,

    // Use previous data while fetching new data to prevent UI flicker
    placeholderData: prev => prev,

    // Add proper caching configuration
    refetchInterval: 60_000, // refetch every 1 minute
  })

  return {
    data: preMiningPools,
    // Composite loading state:
    // - isPoolsLoading: true while base pools are loading
    // - isPreMiningLoading: true while pre-mining data is loading
    // This creates a smooth loading experience when transitioning states
    isLoading: isPoolsLoading || isPreMiningLoading,
  }
}

/**
 * Hook to fetch user-specific pre-mining data
 */
export function useUserPreMiningData({ initialPools }: { initialPools?: PreMiningPool[] }) {
  const chainId = useChainId()
  const { address } = useAccount()
  const { data: preMiningPools, isLoading: isPreMiningPoolsLoading } = usePreMiningPools()

  // Create a digest for preMiningPools
  const poolsDigest = useMemo(() => createPoolsDigest(preMiningPools), [preMiningPools])

  const { data: userPreMiningPools, isLoading: isUserDataLoading } = useQuery({
    queryKey: ['preMiningPools', chainId, address, poolsDigest],
    queryFn: () =>
      fetchUserPreMiningData({
        chainId,
        address: address as Address,
        pools: preMiningPools || initialPools || [],
      }),
    enabled: Boolean(preMiningPools) && !isPreMiningPoolsLoading,
    placeholderData: prev => {
      if (prev) return prev
      return initialPools
    },
    refetchInterval: 60_000,
  })

  const displayData = userPreMiningPools?.length > 0 ? userPreMiningPools : initialPools

  return {
    data: displayData,
    isLoading: isPreMiningPoolsLoading || isUserDataLoading,
  }
}

/**
 * Hook to stake LP tokens in a pre-mining pool
 */
export function usePreMiningStake() {
  const queryClient = useQueryClient()
  const chainId = useChainId()
  const { address: account } = useAccount()
  const { mutateAsync: approve } = useApproveToken()

  return useMutation({
    mutationFn: async ({ pool, amount }: { pool: PreMiningPool; amount: string | number }) => {
      if (!account) throw new Error('No account connected')

      const amountWei = parseUnits(amount.toString(), 18).toString()

      // Check allowance first
      const hasAllowance = await checkTokenAllowance({
        tokenAddress: pool.address,
        owner: account,
        spender: CONTRACTS.preMining[chainId],
        amount: amountWei,
      })

      // Approve if needed
      if (!hasAllowance) {
        await approve({
          tokenAddress: pool.address,
          spender: CONTRACTS.preMining[chainId],
          amount: amountWei,
          symbol: pool.symbol,
        })
      }

      // Stake LP tokens
      const receipt = await stakeInPreMining({
        pid: pool.pid,
        amount,
        chainId,
      })

      return receipt
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
      queryClient.invalidateQueries({ queryKey: ['basePreMiningPools'] })
      queryClient.invalidateQueries({ queryKey: ['preMiningPools'] })

      trackLiquidity({
        preMining: true,
        walletAddress: account as string,
        amount: variables.amount,
        currency: variables.pool.symbol,
        pool: variables.pool.symbol,
        contractAddress: CONTRACTS.preMining[chainId],
        amountUSD: variables.pool.lpPrice * Number(variables.amount),
        alm: getAlm(variables.pool),
        strategy: variables.pool.type,
      })
    },
  })
}

/**
 * Hook to unstake LP tokens from a pre-mining pool
 */
export function usePreMiningUnstake() {
  const queryClient = useQueryClient()
  const chainId = useChainId()
  const { address: account } = useAccount()

  return useMutation({
    mutationFn: async ({ pool, amount }: { pool: PreMiningPool; amount: string | number }) => {
      if (!account) throw new Error('No account connected')

      const receipt = await unstakeFromPreMining({
        pid: pool.pid,
        amount,
        chainId,
      })

      return receipt
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
      queryClient.invalidateQueries({ queryKey: ['basePreMiningPools'] })
      queryClient.invalidateQueries({ queryKey: ['preMiningPools'] })

      trackLiquidity({
        unstake: true,
        preMining: true,
        walletAddress: account as string,
        amount: variables.amount,
        currency: variables.pool.symbol,
        pool: variables.pool.symbol,
        contractAddress: CONTRACTS.preMining[chainId],
        amountUSD: variables.pool.lpPrice * Number(variables.amount),
        alm: getAlm(variables.pool),
        strategy: variables.pool.type,
      })
    },
  })
}

/**
 * Hook for emergency withdrawal from a pre-mining pool
 * This will forfeit any pending rewards
 */
export function usePreMiningEmergencyWithdraw() {
  const queryClient = useQueryClient()
  const chainId = useChainId()
  const { address: account } = useAccount()

  return useMutation({
    mutationFn: async ({ pool }: { pool: PreMiningPool }) => {
      if (!account) throw new Error('No account connected')

      const receipt = await emergencyWithdrawFromPreMining({
        pid: pool.pid,
        chainId,
      })

      return receipt
    },
    onSuccess: (_data, _variables) => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
      queryClient.invalidateQueries({ queryKey: ['basePreMiningPools'] })
      queryClient.invalidateQueries({ queryKey: ['preMiningPools'] })
    },
  })
}

export function useUserTotalPendingRewards() {
  const chainId = useChainId()
  const { address: account } = useAccount()
  const { data: preMiningPools, isLoading: isPreMiningPoolsLoading } = usePreMiningPools()
  return useQuery({
    queryKey: ['preMiningPools', chainId, account],
    queryFn: () => fetchUserTotalPendingRewards({ chainId, address: account as Address, pools: preMiningPools || [] }),
    enabled: Boolean(preMiningPools) && !isPreMiningPoolsLoading,
    refetchInterval: 5_000, // refetch every 5 seconds
  })
}

interface EcatexTrackingResponse {
  polygonEcatexBalance: number
  locked: boolean
}

/**
 * Hook to fetch ecatex tracking data for a given address
 */
export function useEcatexTracking(address?: Address) {
  const chainId = useChainId()
  return useQuery<EcatexTrackingResponse>({
    queryKey: ['preMiningPools', address],
    queryFn: async () => {
      if (!address) throw new Error('Address is required')

      const response = await fetch(`${serviceUrls[chainId].backend}/tracking/ecatex?address=${address}`)

      if (!response.ok) {
        throw new Error(`Failed to fetch ecatex data: ${response.statusText}`)
      }

      return response.json()
    },
    enabled: Boolean(address),
    refetchInterval: 60_000, // refetch every 1 minute
  })
}

/**
 * Hook to harvest rewards from all pre-mining pools with pending rewards
 * Executes harvest transactions sequentially for all pools with pending rewards
 */
export function usePreMiningHarvestAll() {
  const queryClient = useQueryClient()
  const chainId = useChainId()
  const { address: account } = useAccount()

  return useMutation({
    mutationFn: async ({ pools }: { pools: PreMiningPool[] }) => {
      if (!account) throw new Error('No account connected')
      const poolsWithRewards = pools.filter(pool => pool.account?.earnings?.gt(0))
      if (poolsWithRewards.length === 0) {
        throw new Error('No pending rewards to harvest')
      }
      const totalPendingRewards = poolsWithRewards.reduce(
        (total, pool) => total.plus(pool.account?.earnings || 0),
        new BigNumber(0),
      )
      startTransactionGroup({
        title: 'Harvest All Rewards',
        description: `Harvesting rewards from ${poolsWithRewards.length} pre-mining pools`,
        steps: poolsWithRewards.map(pool => ({
          title: 'Harvest Rewards',
          description: `Harvesting rewards from ${pool.symbol}`,
        })),
      })

      const receipts = []
      for (const pool of poolsWithRewards) {
        const receipt = await harvestFromPreMining({
          pid: pool.pid,
          chainId,
        })
        receipts.push(receipt)
      }

      return {
        receipts,
        totalPendingRewards: totalPendingRewards.toString(),
        poolsHarvested: poolsWithRewards.length,
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
      queryClient.invalidateQueries({ queryKey: ['basePreMiningPools'] })
      queryClient.invalidateQueries({ queryKey: ['preMiningPools'] })
    },
  })
}
