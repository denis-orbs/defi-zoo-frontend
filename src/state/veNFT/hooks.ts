import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { BigNumber } from 'bignumber.js'
import { useMemo } from 'react'
import { Address, maxUint256, parseUnits } from 'viem'
import { useAccount, useChainId } from 'wagmi'

import { CONTRACTS } from '@/config'
import { useProject } from '@/context/ProjectProvider'
import { getCurrentEpochStartTime, useEpochTimer } from '@/hooks/useGeneral'
import { trackLocks, trackVoting } from '@/lib/tracking/tracking'
import { formatAmount } from '@/lib/utils'
import { useApproveToken } from '@/state/assets/hooks'
import { checkTokenAllowance } from '@/state/assets/queries'
import {
  fetchTotalNftsMinted,
  fetchTotalVotingPower,
  fetchUserVotingAccountInfo,
  fetchVeNFTsFromAddress,
} from '@/state/veNFT/queries'

import {
  createVeNFTLock,
  delegate,
  extendVeNFTLock,
  increaseVeNFTAmount,
  mergeVeNFT,
  pokeVotes,
  resetVotes,
  splitVeNFT,
  transferVeNFT,
  unlockPermanentVeNFT,
  voteForGauges,
  withdrawVeNFTLock,
} from './mutations'
import { VeNFT, VotingAccountInfo } from './types'

/**
 * Hook to fetch all veNFTs owned by the connected user
 * @returns Query result containing array of user's veNFTs
 */
export default function useUserVeNFTs() {
  const { chainId, address: account } = useAccount()
  const { data, ...rest } = useQuery<VeNFT[], Error>({
    queryKey: ['veNFTs', chainId, account],
    queryFn: () => fetchVeNFTsFromAddress({ chainId, account }),
    enabled: !!chainId && !!account,
    staleTime: 60 * 1000, // Consider data fresh for 60 seconds
    placeholderData: old => old,
  })

  return { data: data ?? [], ...rest }
}

/**
 * Hook to fetch user's voting account information
 * @returns Query result containing user's voting power and vote data
 */
export function useUserVotingAccountInfo() {
  const { chainId, address: account } = useAccount()
  return useQuery<VotingAccountInfo, Error>({
    queryKey: ['votingAccountInfo', chainId, account],
    queryFn: () => fetchUserVotingAccountInfo({ chainId, account }),
    enabled: !!chainId && !!account,
  })
}

/**
 * Hook to merge two veNFTs together
 * Handles vote reset and rebase claims for source veNFT before merging
 */
export function useMergeVeNFT() {
  const queryClient = useQueryClient()
  const { chainId } = useAccount()

  return useMutation({
    mutationFn: async ({ fromVeNFT, toVeNFT }: { fromVeNFT: VeNFT; toVeNFT: VeNFT }) => {
      if (!chainId) throw new Error('Missing chainId')

      return mergeVeNFT({
        fromVeNFT,
        toVeNFT,
        chainId,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['veNFTs'] })
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['votingAccountInfo'] })
    },
  })
}

/**
 * Hook to increase the locked amount of a veNFT
 * Handles token approval flow and amount conversion to wei
 */
export function useIncreaseVeNFTAmount() {
  const queryClient = useQueryClient()
  const { chainId, address: account } = useAccount()
  const { mutateAsync: approve } = useApproveToken()

  return useMutation({
    mutationFn: async ({ tokenId, amount }: { tokenId: number; amount: string }) => {
      if (!chainId || !account) throw new Error('Missing chainId or account')

      // Convert amount to wei
      const amountWei = parseUnits(amount, 18).toString()

      // Check allowance
      const hasAllowance = await checkTokenAllowance({
        tokenAddress: CONTRACTS.protocolToken[chainId],
        owner: account,
        spender: CONTRACTS.veNFT[chainId],
        amount: amountWei,
      })

      // Approve if needed
      if (!hasAllowance) {
        await approve({
          tokenAddress: CONTRACTS.protocolToken[chainId],
          spender: CONTRACTS.veNFT[chainId],
          amount: maxUint256.toString(),
          symbol: 'Symbol',
        })
      }

      return increaseVeNFTAmount({
        tokenId,
        amount: amountWei,
        chainId,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['veNFTs'] })
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['votingAccountInfo'] })
    },
  })
}

/**
 * Hook to extend the lock duration of a veNFT
 * Converts selected date to unlock time in seconds
 */
export function useExtendVeNFTLock() {
  const queryClient = useQueryClient()
  const { chainId } = useAccount()

  return useMutation({
    mutationFn: async ({
      tokenId,
      selectedDate,
      isPermanent,
    }: {
      tokenId: number
      selectedDate: Date
      isPermanent: boolean
    }) => {
      if (!chainId) throw new Error('Missing chainId')

      // Calculate unlock time in seconds from now
      const unlockTime = Math.floor((selectedDate.getTime() - Date.now()) / 1000) + 100

      return extendVeNFTLock({
        tokenId,
        unlockTime,
        isPermanent,
        chainId,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['veNFTs'] })
      queryClient.invalidateQueries({ queryKey: ['votingAccountInfo'] })
    },
  })
}

/**
 * Hook to create a new veNFT lock
 * Handles token approval and converts selected date to unlock time
 */
export function useCreateVeNFTLock() {
  const queryClient = useQueryClient()
  const { chainId, address: account } = useAccount()
  const { mutateAsync: approve } = useApproveToken()
  const { currentProject } = useProject()

  return useMutation({
    mutationFn: async ({
      amount,
      selectedDate,
      isPermanent,
    }: {
      amount: string
      selectedDate: Date
      isPermanent: boolean
    }) => {
      if (!chainId || !account) throw new Error('Missing chainId or account')

      // Convert amount to wei
      const amountWei = parseUnits(amount, 18).toString()

      // Check allowance
      const hasAllowance = await checkTokenAllowance({
        tokenAddress: CONTRACTS.protocolToken[chainId],
        owner: account,
        spender: CONTRACTS.veNFT[chainId],
        amount: amountWei,
      })

      // Approve if needed
      if (!hasAllowance) {
        await approve({
          tokenAddress: CONTRACTS.protocolToken[chainId],
          spender: CONTRACTS.veNFT[chainId],
          amount: maxUint256.toString(),
          symbol: currentProject?.token?.symbol || 'Token',
        })
      }

      // Calculate unlock time in seconds from now
      const unlockTime = Math.floor((selectedDate.getTime() - Date.now()) / 1000)

      return createVeNFTLock({
        amount: amountWei,
        unlockTime,
        isPermanent,
        chainId,
      })
    },
    onMutate: async _variables => {
      const totalNfts = await fetchTotalNftsMinted({ chainId })
      const createdNftId = totalNfts.plus(1).toNumber()
      return { createdNftId }
    },
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ['veNFTs'] })
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['votingAccountInfo'] })
      trackLocks({
        walletAddress: account,
        veNFTid: context.createdNftId.toString(),
        amount: variables.amount,
        maxLocked: variables.isPermanent,
        unlockDate: `${variables.selectedDate.getDay()}/${variables.selectedDate.getMonth()}/${variables.selectedDate.getFullYear()}`,
      })
    },
  })
}

/**
 * Hook to split a veNFT into multiple new veNFTs
 * Handles vote reset and rebase claims before splitting
 */
export function useSplitVeNFT() {
  const queryClient = useQueryClient()
  const { chainId } = useAccount()

  return useMutation({
    mutationFn: async ({ fromVeNFT, weights }: { fromVeNFT: VeNFT; weights: number[] }) => {
      if (!chainId) throw new Error('Missing chainId')

      return splitVeNFT({
        fromVeNFT,
        weights,
        chainId,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['veNFTs'] })
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['votingAccountInfo'] })
    },
  })
}

/**
 * Hook to transfer a veNFT to another address
 * Handles vote reset before transfer
 */
export function useTransferVeNFT() {
  const queryClient = useQueryClient()
  const { chainId, address: account } = useAccount()

  return useMutation({
    mutationFn: async ({ fromVeNFT, to }: { fromVeNFT: VeNFT; to: Address }) => {
      if (!chainId || !account) throw new Error('Missing chainId or account')

      return transferVeNFT({
        fromVeNFT,
        from: account,
        to,
        chainId,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['veNFTs'] })
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['votingAccountInfo'] })
    },
  })
}

/**
 * Hook to withdraw locked tokens from a veNFT
 * Handles vote reset before withdrawal
 */
export function useWithdrawVeNFTLock() {
  const queryClient = useQueryClient()
  const { chainId } = useAccount()

  return useMutation({
    mutationFn: async ({ veNFT }: { veNFT: VeNFT }) => {
      if (!chainId) throw new Error('Missing chainId')

      return withdrawVeNFTLock({
        veNFT,
        chainId,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['veNFTs'] })
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['votingAccountInfo'] })
    },
  })
}

/**
 * Hook to unlock a permanent veNFT lock
 * Handles vote reset before unlocking
 */
export function useUnlockPermanentVeNFT() {
  const queryClient = useQueryClient()
  const { chainId } = useAccount()

  return useMutation({
    mutationFn: async ({ veNFT }: { veNFT: VeNFT }) => {
      if (!chainId) throw new Error('Missing chainId')

      return unlockPermanentVeNFT({
        veNFT,
        chainId,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['veNFTs'] })
      queryClient.invalidateQueries({ queryKey: ['votingAccountInfo'] })
    },
  })
}

/**
 * Hook to cast votes for gauges
 * Handles vote weight validation and submission
 */
export function useVoteForGauges() {
  const queryClient = useQueryClient()
  const { chainId, address: account } = useAccount()
  const { epoch } = useEpochTimer()

  return useMutation({
    mutationFn: async ({ tokens, weights }: { tokens: Address[]; weights: number[]; totalVotingPower: BigNumber }) => {
      if (!chainId) throw new Error('Missing chainId')

      // Filter out zero votes
      const nonZeroVotes = weights
        .map((weight, index) => ({ weight, token: tokens[index] }))
        .filter(vote => vote.weight > 0)

      return voteForGauges({
        tokens: nonZeroVotes.map(v => v.token),
        weights: nonZeroVotes.map(v => v.weight),
        chainId,
      })
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['votingAccountInfo'] })
      queryClient.invalidateQueries({ queryKey: ['gauges'] })
      trackVoting({
        walletAddress: account,
        gauges: variables.tokens,
        epoch,
        totalVotingPower: formatAmount(variables.totalVotingPower),
      })
    },
  })
}

/**
 * Hook to reset all votes
 */
export function useResetVotes() {
  const queryClient = useQueryClient()
  const { chainId } = useAccount()

  return useMutation({
    mutationFn: async () => {
      if (!chainId) throw new Error('Missing chainId')
      return resetVotes({ chainId })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['votingAccountInfo'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
      queryClient.invalidateQueries({ queryKey: ['veNFTs'] })
    },
  })
}

/**
 * Hook to poke (re-apply) existing votes
 */
export function usePokeVotes() {
  const queryClient = useQueryClient()
  const { chainId } = useAccount()

  return useMutation({
    mutationFn: async () => {
      if (!chainId) throw new Error('Missing chainId')
      return pokeVotes({ chainId })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['votingAccountInfo'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
      queryClient.invalidateQueries({ queryKey: ['veNFTs'] })
    },
  })
}

/**
 * Hook to fetch total voting power for the current epoch
 * @returns Query result containing total voting power
 */
export function useTotalVotingPower() {
  const chainId = useChainId()
  const currentEpochStartTime = useMemo(() => getCurrentEpochStartTime(chainId), [chainId])

  return useQuery<BigNumber, Error>({
    queryKey: ['totalVotingPower', chainId, currentEpochStartTime],
    queryFn: () => fetchTotalVotingPower({ chainId, timestamp: currentEpochStartTime }),
    enabled: !!chainId,
    staleTime: 5 * 60 * 1000, // Consider data fresh for 5 minutes
    placeholderData: new BigNumber(0),
  })
}

/**
 * Hook to delegate an veNFT
 */
export function useDelegate() {
  const queryClient = useQueryClient()
  const { chainId, address: account } = useAccount()

  return useMutation({
    // eslint-disable-next-line unused-imports/no-unused-vars
    mutationFn: async ({ id, to, manager }: { id: string; to: Address; manager: string }) => {
      if (!chainId || !account) throw new Error('Missing chainId or account')
      const receipt = await delegate({
        chainId,
        id,
        to,
      })
      return receipt
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['veNFTs'] })
      queryClient.invalidateQueries({ queryKey: ['managers'] })
      queryClient.invalidateQueries({ queryKey: ['votingAccountInfo'] })
      queryClient.invalidateQueries({ queryKey: ['autoVoters'] })
      trackLocks({
        delegate: true,
        walletAddress: account,
        veNFTid: variables.id,
        delegatee: variables.manager ?? variables.to,
        delegateToManager: !!variables.manager,
      })
    },
  })
}
