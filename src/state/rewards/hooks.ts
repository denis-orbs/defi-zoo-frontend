import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Address } from 'viem'
import { useAccount } from 'wagmi'

import { CONTRACTS } from '@/config'
import { errorToast, successToast } from '@/lib/notify'
import { useUserBalances } from '@/state/assets'
import { useGauges } from '@/state/pools'
import { VeNFT } from '@/state/veNFT'
import useUserVeNFTs from '@/state/veNFT/hooks'

import { claimAllBribeRewards, claimAllFeeRewards, claimBribeRewards, claimFeeRewards, claimRebase } from './mutations'
import { fetchBribeRewards, fetchFeeRewards, fetchGetVeNFTRewards } from './queries'
import { PoolWithRewards } from './types'

// QUERIES
export const useGetVeNFTRewards = ({ veNft }: { veNft: VeNFT | null }) => {
  // Get gauges data internally
  const { data: gauges } = useGauges()
  const { data: assets } = useUserBalances()
  const { chainId, address: account } = useAccount()

  return useQuery<PoolWithRewards[], Error>({
    queryKey: ['veNFTRewards', chainId, account, veNft?.id],
    queryFn: () => fetchGetVeNFTRewards({ chainId, gauges, assets, veNft }),
    // Only enable the query when we have all required data AND veNft exists
    enabled: !!gauges && !!assets && !!veNft,
    refetchInterval: 50000,
    placeholderData: [],
    staleTime: 30000,
  })
}

export const useGetBribeRewards = ({ pool, veNft }: { pool: PoolWithRewards; veNft: VeNFT }) =>
  useQuery<Address[], Error>({
    queryKey: ['bribeRewards', pool.address, veNft.id],
    queryFn: () => fetchBribeRewards({ pool, veNft }),
    enabled: !!pool && !!veNft,
    refetchInterval: 10000,
    placeholderData: [],
  })

export const useGetFeeRewards = ({ pool, veNft }: { pool: PoolWithRewards; veNft: VeNFT }) =>
  useQuery<Address[], Error>({
    queryKey: ['feeRewards', pool.address, veNft.id],
    queryFn: () => fetchFeeRewards({ pool, veNft }),
    enabled: !!pool && !!veNft,
    refetchInterval: 50000,
    placeholderData: [],
  })

export const useGetAllRewards = () => {
  const { data: veNfts } = useUserVeNFTs()
  const { data: gauges } = useGauges()
  const { data: userBalances } = useUserBalances()
  const { chainId, address: account } = useAccount()

  return useQuery<{ pools: PoolWithRewards[]; totalUsd: number }, Error>({
    queryKey: ['allRewards', chainId, account],
    queryFn: async () => {
      if (!veNfts?.length) return { pools: [], totalUsd: 0 }

      // Fetch rewards for all veNFTs in parallel
      const allRewards = await Promise.all(
        veNfts.map(veNft => fetchGetVeNFTRewards({ chainId, gauges, assets: userBalances, veNft, batchSize: 100 })),
      )

      // Merge and deduplicate rewards by pool address
      const uniquePools = allRewards.flat().reduce<PoolWithRewards[]>((unique, reward) => {
        const exists = unique.find(item => item.address === reward.address)
        if (!exists) {
          unique.push(reward)
        }
        return unique
      }, [])

      // Calculate total USD value
      let totalUsd = uniquePools.reduce((total, pool) => total + (pool.totalUsd?.toNumber() || 0), 0)

      // Add rebase rewards if applicable
      const protocolToken = userBalances?.find(
        asset => asset.address?.toLowerCase() === CONTRACTS.protocolToken[chainId]?.toLowerCase(),
      )

      if (veNfts?.length > 0 && protocolToken?.price) {
        veNfts.forEach(veNft => {
          if (veNft.rebase_amount) {
            totalUsd += veNft.rebase_amount.times(protocolToken.price).toNumber()
          }
        })
      }

      return {
        pools: uniquePools,
        totalUsd,
      }
    },
    enabled: !!gauges && !!userBalances && !!veNfts?.length && !!chainId && !!account,
    placeholderData: { pools: [], totalUsd: 0 },
    staleTime: 30000,
  })
}

// MUTATIONS
export const useClaimBribes = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (params: Parameters<typeof claimBribeRewards>[0]) => {
      try {
        const receipt = await claimBribeRewards(params)
        successToast('Bribe Rewards Claimed', receipt?.transactionHash)
        queryClient.invalidateQueries({ queryKey: ['rewards'] })
        queryClient.invalidateQueries({ queryKey: ['bribeRewards'] })
        return receipt
      } catch (error) {
        errorToast('Failed to claim bribe rewards', error)
        throw error
      }
    },
  })
}

export const useClaimFees = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (params: Parameters<typeof claimFeeRewards>[0]) => {
      try {
        const receipt = await claimFeeRewards(params)
        successToast('Fee Rewards Claimed', receipt.transactionHash)
        queryClient.invalidateQueries({ queryKey: ['rewards'] })
        queryClient.invalidateQueries({ queryKey: ['feeRewards'] })
        return receipt
      } catch (error) {
        errorToast('Failed to claim fee rewards', error)
        throw error
      }
    },
  })
}

// Combined claim for bribes and fees
export const useClaimBribesAndFees = () => {
  const { mutateAsync: claimBribes } = useClaimBribes()
  const { mutateAsync: claimFees } = useClaimFees()

  return useMutation({
    mutationFn: async ({ pool, veNft }: { pool: PoolWithRewards; veNft: VeNFT }) => {
      // Fetch both rewards first
      const [bribeTokens, feeTokens] = await Promise.all([
        fetchBribeRewards({ pool, veNft }),
        fetchFeeRewards({ pool, veNft }),
      ])
      // Execute claims in parallel
      const [bribeReceipt, feeReceipt] = await Promise.all([
        claimBribes({ pool, veNft, bribeTokens }),
        claimFees({ pool, veNft, feeTokens }),
      ])

      return { bribeReceipt, feeReceipt }
    },
  })
}

export const useClaimAllBribes = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: Parameters<typeof claimAllBribeRewards>[0]) => {
      try {
        const receipt = await claimAllBribeRewards(params)
        successToast('All Bribe Rewards Claimed', receipt?.transactionHash)
        queryClient.invalidateQueries({ queryKey: ['rewards'] })
        queryClient.invalidateQueries({ queryKey: ['bribeRewards'] })
        return receipt
      } catch (error) {
        errorToast('Failed to claim all bribe rewards', error)
        throw error
      }
    },
  })
}

export const useClaimAllFees = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: Parameters<typeof claimAllFeeRewards>[0]) => {
      try {
        const receipt = await claimAllFeeRewards(params)
        successToast('All Fee Rewards Claimed', receipt?.transactionHash)
        queryClient.invalidateQueries({ queryKey: ['rewards'] })
        queryClient.invalidateQueries({ queryKey: ['feeRewards'] })
        return receipt
      } catch (error) {
        errorToast('Failed to claim all fee rewards', error)
        throw error
      }
    },
  })
}

export const useClaimAllBribesAndFees = () => {
  const { mutateAsync: claimAllBribes } = useClaimAllBribes()
  const { mutateAsync: claimAllFees } = useClaimAllFees()

  return useMutation({
    mutationFn: async ({ pools, veNft }: { pools: PoolWithRewards[]; veNft: VeNFT }) => {
      // Don't await on claimAllBribes so we can line up the fee transaction if its there
      claimAllBribes({ pools, veNft })
      await claimAllFees({ pools, veNft })
    },
  })
}

export const useClaimRebase = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: claimRebase,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rewards'] })
      queryClient.invalidateQueries({ queryKey: ['bribeRewards'] })
    },
  })
}
