import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Address } from 'viem'
import { useAccount, useChainId } from 'wagmi'

import { trackAirdrop } from '@/lib/tracking/tracking'

import { claimAirdrop } from './mutations'
import { fetchAirdropData, fetchHasClaimed } from './queries'
import { AirdropResponse } from './types'

/**
 * Hook to fetch airdrop data for the connected user
 * @returns Query result containing airdrop data
 */
export function useAirdrop() {
  const chainId = useChainId()
  const { address } = useAccount()

  return useQuery<AirdropResponse, Error>({
    queryKey: ['airdrop', chainId, address],
    queryFn: () => fetchAirdropData({ chainId, address: address as Address }),
    enabled: !!chainId && !!address,
    refetchInterval: 60_000, // Refetch every 60 seconds
    staleTime: 30_000, // Consider data stale after 30 seconds
  })
}

/**
 * Hook for claiming airdrop tokens
 * @returns Mutation object for claiming airdrop
 */
export function useClaimAirdrop() {
  const queryClient = useQueryClient()
  const chainId = useChainId()
  const { address: account } = useAccount()

  return useMutation({
    mutationFn: async ({ airdropData }: { airdropData: AirdropResponse }) => {
      if (!account) throw new Error('No account connected')
      if (!chainId) throw new Error('No chain ID')

      return claimAirdrop({
        account,
        amount: airdropData.claimable,
        veShare: airdropData.veShare,
        proof: airdropData.proof,
        chainId,
      })
    },
    onSuccess: (_data, variables) => {
      // Invalidate and refetch airdrop data
      queryClient.invalidateQueries({ queryKey: ['airdrop'] })
      queryClient.invalidateQueries({ queryKey: ['hasClaimed'] })
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })

      // Track the claim event
      if (account) {
        trackAirdrop({
          walletAddress: account,
          amount: variables.airdropData.claimable.toString(),
          currency: 'veToken',
        })
      }
    },
  })
}

/**
 * Hook to fetch airdrop data for a specific address
 * @param address - The address to fetch airdrop data for
 * @returns Query result containing airdrop data
 */
export function useAirdropForAddress(address?: Address) {
  const chainId = useChainId()

  return useQuery<AirdropResponse, Error>({
    queryKey: ['airdrop', chainId, address],
    queryFn: () => fetchAirdropData({ chainId, address: address as Address }),
    enabled: !!chainId && !!address,
    refetchInterval: 60_000, // Refetch every 60 seconds
    staleTime: 30_000, // Consider data stale after 30 seconds
  })
}

/**
 * Hook to check if the connected user has already claimed their airdrop
 * @returns Query result containing claimed status
 */
export function useHasClaimed() {
  const chainId = useChainId()
  const { address } = useAccount()

  return useQuery<boolean, Error>({
    queryKey: ['hasClaimed', chainId, address],
    queryFn: () => fetchHasClaimed({ chainId, address: address as Address }),
    enabled: !!chainId && !!address,
    refetchInterval: 60_000, // Refetch every 60 seconds
    staleTime: 30_000, // Consider data stale after 30 seconds
  })
}
