import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Address, maxUint256, parseUnits } from 'viem'
import { useAccount, useChainId } from 'wagmi'

import { CONTRACTS } from '@/config'
import { useApproveToken } from '@/state/assets/hooks'
import { checkTokenAllowance } from '@/state/assets/queries'
import { usePools } from '@/state/pools/hooks'

import { emergencyWithdrawFromPreMining, stakeInPreMining, unstakeFromPreMining } from './mutations'
import { enrichPoolsWithPreMiningData, fetchUserPreMiningData } from './queries'
import { PreMiningPool } from './types'

export function usePreMiningPools() {
  const chainId = useChainId()
  // Get base pools data from the pools hook
  const { data: pools, isLoading: isPoolsLoading } = usePools()

  // Fetch and manage pre-mining specific data
  const { data: preMiningPools, isLoading: isPreMiningLoading } = useQuery({
    // Unique key for this query, changes when chainId changes
    queryKey: ['preMiningPools', chainId, pools?.length],

    // Function to fetch pre-mining data and enrich it with pool information
    queryFn: () => enrichPoolsWithPreMiningData({ chainId, pools: pools || [] }),

    // Only run query when we have pools data and it's finished loading
    enabled: Boolean(pools) && !isPoolsLoading,

    // Use previous data while fetching new data to prevent UI flicker
    placeholderData: prev => prev,

    // Add proper caching configuration
    staleTime: 60 * 1000, // 1 minute - consider data fresh for this long
    gcTime: 5 * 60 * 1000, // 5 minutes - keep data in cache for this long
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

  const { data: userPreMiningPools, isLoading: isUserDataLoading } = useQuery({
    queryKey: ['userPreMiningData', chainId, address, preMiningPools?.length],
    queryFn: () =>
      fetchUserPreMiningData({
        chainId,
        address: address as Address,
        pools: preMiningPools || initialPools || [],
      }),
    enabled: Boolean(address) && Boolean(preMiningPools) && !isPreMiningPoolsLoading,
    initialData: initialPools,
    placeholderData: prev => prev,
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
          amount: maxUint256.toString(),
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
    onSuccess: (_data, _variables) => {
      queryClient.invalidateQueries({ queryKey: ['preMiningPools'] })
      queryClient.invalidateQueries({ queryKey: ['userPreMiningData'] })
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })

      // trackLiquidity({
      //   walletAddress: account as string,
      //   amount: variables.amount,
      //   currency: variables.pool.symbol,
      //   contractAddress: CONTRACTS.preMining[chainId],
      //   amountUSD: variables.pool.lpPrice * Number(variables.amount),
      // })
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
    onSuccess: (_data, _variables) => {
      queryClient.invalidateQueries({ queryKey: ['preMiningPools'] })
      queryClient.invalidateQueries({ queryKey: ['userPreMiningData'] })
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })

      // trackLiquidity({
      //   unstake: true,
      //   walletAddress: account as string,
      //   amount: variables.amount,
      //   currency: variables.pool.symbol,
      //   contractAddress: CONTRACTS.preMining[chainId],
      //   amountUSD: variables.pool.lpPrice * Number(variables.amount),
      // })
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
      queryClient.invalidateQueries({ queryKey: ['preMiningPools'] })
      queryClient.invalidateQueries({ queryKey: ['userPreMiningData'] })
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
    },
  })
}
