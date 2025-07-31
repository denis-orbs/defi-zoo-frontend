import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Address, maxUint256, parseUnits } from 'viem'
import { useAccount, useChainId } from 'wagmi'

import { STABLECOINS } from '@/config/tokens'
import { trackIdo } from '@/lib/tracking/tracking'
import { useApproveToken, useUserBalances } from '@/state/assets/hooks'
import { checkTokenAllowance } from '@/state/assets/queries'

import { claimTokens, commitEth, commitTokens, withdrawCommitment } from './mutations'
import { fetchCrowdsaleInfo, fetchCrowdsaleUserInfo } from './queries'
import { Crowdsale } from './types'

/**
 * Hook to fetch basic crowdsale information (can be used server-side)
 */
export function useCrowdsaleInfo() {
  const chainId = useChainId()
  const { data: assets } = useUserBalances()

  // Fetch basic crowdsale info
  return useQuery({
    queryKey: ['crowdsale', 'info', chainId, assets],
    queryFn: () => fetchCrowdsaleInfo({ chainId, assets }),
    enabled: Boolean(chainId),
    refetchInterval: 60 * 1000, // 1 minute
    refetchOnMount: true, // Refetch when component mounts
    refetchOnWindowFocus: true, // Refetch when window regains focus
    retry: (failureCount, error) => {
      // Don't retry if we're dealing with no contract scenario
      if (error?.message?.includes('No crowdsale contract available')) {
        return false
      }
      return failureCount < 3
    },
  })
}

/**
 * Hook to fetch user-specific crowdsale information (client-side only)
 */
export function useCrowdsaleUserInfo() {
  const chainId = useChainId()
  const { address: account } = useAccount()
  const { data: crowdsaleInfo } = useCrowdsaleInfo()

  // Fetch user-specific info if user is connected
  return useQuery({
    queryKey: ['crowdsale', 'userInfo', chainId, account],
    queryFn: () =>
      fetchCrowdsaleUserInfo({
        chainId,
        account,
        crowdsale: crowdsaleInfo,
      }),
    enabled: Boolean(account && crowdsaleInfo?.pointList),
    staleTime: 30 * 1000, // 30 seconds
  })
}

/**
 * Combined hook that uses both hooks above (for backward compatibility)
 */
export function useCrowdsale({ initialData }: { initialData?: Crowdsale } = {}) {
  const {
    data: crowdsaleInfoQuery,
    isLoading: isLoadingCrowdsaleInfo,
    error: crowdsaleInfoError,
    refetch: refetchCrowdsaleInfo,
  } = useCrowdsaleInfo()
  const {
    data: userInfoQuery,
    isLoading: isLoadingUserInfo,
    error: userInfoError,
    refetch: refetchUserInfo,
  } = useCrowdsaleUserInfo()
  const { address: account } = useAccount()

  // Combine the data, using initialData if provided and no fetched data yet
  const data: Crowdsale | undefined = crowdsaleInfoQuery
    ? {
        ...crowdsaleInfoQuery,
        account: userInfoQuery,
      }
    : initialData

  return {
    data,
    isLoading: isLoadingCrowdsaleInfo || (account && isLoadingUserInfo),
    error: crowdsaleInfoError || userInfoError,
    refetch: () => {
      refetchCrowdsaleInfo()
      if (account) refetchUserInfo()
    },
  }
}

/**
 * Hook for committing ETH to a crowdsale
 */
export function useCommit() {
  const queryClient = useQueryClient()
  const { address: account } = useAccount()
  const chainId = useChainId()

  return useMutation({
    mutationFn: async ({
      crowdsale,
      amount,
      beneficiary,
    }: {
      crowdsale: Crowdsale
      amount: string
      beneficiary?: `0x${string}`
    }) => {
      if (!account) throw new Error('No account connected')

      // Convert amount to wei
      const amountWei = parseUnits(amount, 18)

      return commitEth({
        crowdsaleAddress: crowdsale.address,
        amount: amountWei,
        beneficiary,
      })
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['crowdsale', 'userInfo'] })
      queryClient.invalidateQueries({ queryKey: ['crowdsale', 'info'] })
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })

      trackIdo({
        commit: true,
        walletAddress: account as string,
        amount: variables.amount,
        currency: variables.crowdsale.paymentToken.symbol || STABLECOINS[chainId]?.USDC.symbol,
        contractAddress: variables.crowdsale.address,
        amountUSD: variables.crowdsale.paymentToken?.price
          ? Number(variables.amount) * variables.crowdsale.paymentToken.price
          : undefined,
      })
    },
  })
}

/**
 * Hook for committing tokens to a crowdsale
 */
export function useCommitTokens() {
  const queryClient = useQueryClient()
  const { address: account } = useAccount()
  const { mutateAsync: approve } = useApproveToken()
  const chainId = useChainId()

  return useMutation({
    mutationFn: async ({
      crowdsale,
      amount,
      decimals = 18,
    }: {
      crowdsale: Crowdsale
      amount: string
      decimals?: number
    }) => {
      if (!account) throw new Error('No account connected')

      // Convert amount to token units
      const amountInTokenUnits = parseUnits(amount, decimals)

      // Check and handle token approval
      const allowance = await checkTokenAllowance({
        tokenAddress: crowdsale.paymentCurrency,
        owner: account as Address,
        spender: crowdsale.address,
        amount: amountInTokenUnits.toString(),
      })

      if (!allowance) {
        await approve({
          tokenAddress: crowdsale.paymentCurrency,
          spender: crowdsale.address,
          amount: maxUint256.toString(),
          symbol: 'crowdsale',
        })
      }

      return commitTokens({
        crowdsaleAddress: crowdsale.address,
        amount: amountInTokenUnits,
      })
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['crowdsale', 'userInfo'] })
      queryClient.invalidateQueries({ queryKey: ['crowdsale', 'info'] })
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })

      trackIdo({
        commit: true,
        walletAddress: account as string,
        amount: variables.amount,
        currency: variables.crowdsale.paymentToken.symbol || STABLECOINS[chainId]?.USDC.symbol,
        contractAddress: variables.crowdsale.address,
        amountUSD: variables.crowdsale.paymentToken?.price
          ? Number(variables.amount) * variables.crowdsale.paymentToken.price
          : undefined,
      })
    },
  })
}

/**
 * Hook for claiming tokens from a crowdsale
 */
export function useClaimTokens() {
  const queryClient = useQueryClient()
  const { address: account } = useAccount()

  return useMutation({
    mutationFn: async ({ crowdsale, withBonus = false }: { crowdsale: Crowdsale; withBonus?: boolean }) => {
      if (!account) throw new Error('No account connected')
      return claimTokens({
        crowdsaleAddress: crowdsale.address,
        withBonus,
      })
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['crowdsale', 'userInfo'] })
      queryClient.invalidateQueries({ queryKey: ['crowdsale', 'info'] })
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })

      trackIdo({
        walletAddress: account as string,
        amount: variables.crowdsale.account?.tokenAmount,
        currency: variables.crowdsale.offeringToken?.symbol || 'Token',
        contractAddress: variables.crowdsale.address,
        amountUSD:
          variables.crowdsale.offeringToken?.price && variables.crowdsale.account?.tokenAmount
            ? Number(variables.crowdsale.account.tokenAmount) * variables.crowdsale.offeringToken.price
            : undefined,
        withBonus: variables.withBonus,
        isWhitelisted: variables.crowdsale.account?.isWhitelisted,
      })
    },
  })
}

/**
 * Hook for withdrawing committed funds from a crowdsale
 */
export function useWithdrawCommitment() {
  const queryClient = useQueryClient()
  const { address: account } = useAccount()

  return useMutation({
    mutationFn: async ({ crowdsale }: { crowdsale: Crowdsale }) => {
      if (!account) throw new Error('No account connected')

      return withdrawCommitment({
        crowdsaleAddress: crowdsale.address,
      })
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['crowdsale', 'userInfo'] })
      queryClient.invalidateQueries({ queryKey: ['crowdsale', 'info'] })
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })

      trackIdo({
        withdraw: true,
        walletAddress: account as string,
        amount: variables.crowdsale.account?.commitment.toString() || '0',
        currency: variables.crowdsale.paymentToken?.symbol || 'Token',
        contractAddress: variables.crowdsale.address,
        amountUSD: variables.crowdsale.paymentToken?.price
          ? Number(variables.crowdsale.account?.commitment.toString() || '0') * variables.crowdsale.paymentToken.price
          : undefined,
      })
    },
  })
}

/**
 * Hook to check if a user is whitelisted for a crowdsale
 */
export function useIsWhitelisted(_crowdsaleAddress?: string) {
  const { data: crowdsale } = useCrowdsale()
  const { address: _account } = useAccount()

  return {
    isWhitelisted: crowdsale?.account?.isWhitelisted || false,
    points: crowdsale?.account?.points || 0,
    isLoading: !crowdsale,
  }
}
