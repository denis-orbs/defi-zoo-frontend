import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Address } from 'viem'

import { useUserBalances } from '@/state/assets'
import { useGauges } from '@/state/pools'
import { VeNFT } from '@/state/veNFT'

import { claimAllBribeRewards, claimAllFeeRewards, claimBribeRewards, claimFeeRewards } from './mutations'
import { fetchBribeRewards, fetchFeeRewards, fetchGetVeNFTRewards } from './queries'
import { PoolWithRewards } from './types'

// QUERIES
export const useGetVeNFTRewards = ({
  chainId,
  account,
  veNft,
}: {
  chainId: number
  account: Address
  veNft: VeNFT | null
}) => {
  // Get gauges data internally
  const { data: gauges } = useGauges({ chainId })
  const { data: assets } = useUserBalances({ chainId, account })

  return useQuery<PoolWithRewards[], Error>({
    queryKey: ['rewards', chainId, account, veNft?.id],
    queryFn: () => fetchGetVeNFTRewards({ chainId, gauges, assets, veNft }),
    // Only enable the query when we have all required data AND veNft exists
    enabled: !!gauges && !!assets && !!veNft,
    placeholderData: [],
  })
}

export const useGetBribeRewards = ({ pool, veNft }: { pool: PoolWithRewards; veNft: VeNFT }) =>
  useQuery<Address[], Error>({
    queryKey: ['bribeRewards', pool.address, veNft.id],
    queryFn: () => fetchBribeRewards({ pool, veNft }),
    enabled: !!pool && !!veNft,
    placeholderData: [],
  })

export const useGetFeeRewards = ({ pool, veNft }: { pool: PoolWithRewards; veNft: VeNFT }) =>
  useQuery<Address[], Error>({
    queryKey: ['feeRewards', pool.address, veNft.id],
    queryFn: () => fetchFeeRewards({ pool, veNft }),
    enabled: !!pool && !!veNft,
    placeholderData: [],
  })

// MUTATIONS
export const useClaimBribes = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: claimBribeRewards,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rewards'] })
      queryClient.invalidateQueries({ queryKey: ['bribeRewards'] })
    },
  })
}

export const useClaimFees = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: claimFeeRewards,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rewards'] })
      queryClient.invalidateQueries({ queryKey: ['feeRewards'] })
    },
  })
}

// Use claim bribe and fees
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

      // Then execute the claims
      // Dont await on claimBribes so we can line up the fee transaction if its there.
      claimBribes({ pool, veNft, bribeTokens })
      await claimFees({ pool, veNft, feeTokens })
    },
  })
}

export const useClaimAllBribes = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: claimAllBribeRewards,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rewards'] })
      queryClient.invalidateQueries({ queryKey: ['bribeRewards'] })
    },
  })
}

export const useClaimAllFees = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: claimAllFeeRewards,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rewards'] })
      queryClient.invalidateQueries({ queryKey: ['feeRewards'] })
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
