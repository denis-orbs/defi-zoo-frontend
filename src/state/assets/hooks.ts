import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import BigNumber from 'bignumber.js'
import { Address } from 'viem'
import { useAccount, useChainId } from 'wagmi'

import CONTRACTS from '@/config/contracts'
import { findTokenBalance } from '@/state/assets/utils'

import { approveToken, wrapNativeToken } from './mutations'
import { checkTokenAllowance, fetchAssets, fetchUserAssets, fetchUserNativeBalance } from './queries'
import { Asset } from './types'

export function useAssets() {
  const chainId = useChainId()
  return useQuery<Asset[], Error>({
    queryKey: ['assets', chainId],
    queryFn: async () => {
      const data = await fetchAssets({ chainId })
      return data ?? []
    },
  })
}

export function useUserNativeBalance() {
  const chainId = useChainId()
  const { address } = useAccount()
  const { data: assets } = useAssets()
  return useQuery<Asset, Error>({
    queryKey: ['userBalances', chainId, address, assets?.length],
    queryFn: () => fetchUserNativeBalance({ chainId, assets, account: address }),
    enabled: !!assets,
  })
}

export function useUserBalances() {
  const { address } = useAccount()
  const chainId = useChainId()
  const { data: nativeBalance } = useUserNativeBalance()
  const { data: assets } = useAssets()
  return useQuery<Asset[], Error>({
    queryKey: ['userBalances', chainId, address, nativeBalance, assets?.length],
    queryFn: async () => {
      if (!address) return [nativeBalance, ...assets]
      const tokenBalances = await fetchUserAssets({ assets, account: address })
      return nativeBalance ? [nativeBalance, ...tokenBalances] : tokenBalances
    },
    enabled: !!assets && (address ? !!nativeBalance : true),
  })
}

export function useAsset() {
  const { data: assets, ...rest } = useUserBalances()
  const { address } = useAccount()
  return {
    ...rest,
    data: assets?.find(asset => asset.address.toLowerCase() === address.toLowerCase()),
  }
}

export function useAssetsByAddresses({ addresses }: { addresses: string[] }) {
  const { data: assets, ...rest } = useUserBalances()
  return {
    ...rest,
    data:
      assets?.filter(asset => addresses?.some(address => address?.toLowerCase() === asset?.address?.toLowerCase())) ??
      [],
  }
}

export function useCheckTokenAllowance({
  tokenAddress,
  spender,
  amount,
}: {
  tokenAddress: Address
  spender: Address
  amount: string
}) {
  const { chainId, address } = useAccount()
  return useQuery<boolean, Error>({
    queryKey: ['checkTokenAllowance', chainId, tokenAddress, address, spender, amount],
    queryFn: () => checkTokenAllowance({ tokenAddress, owner: address, spender, amount }),
    enabled: !!chainId && !!tokenAddress && !!address && !!spender && !!amount,
  })
}

export function useApproveToken() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      tokenAddress,
      spender,
      amount,
      symbol,
    }: {
      tokenAddress: Address
      spender: Address
      amount: string
      symbol: string
    }) =>
      approveToken({
        tokenAddress,
        spender,
        amount,
        symbol,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['checkTokenAllowance'] })
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
    },
  })
}

export function useProtocolToken() {
  const chainId = useChainId()
  const { data: userBalances } = useUserBalances()

  if (!chainId || !userBalances) return { data: undefined, isLoading: !userBalances }
  return {
    data: findTokenBalance(userBalances, CONTRACTS.protocolToken[chainId]),
    isLoading: false,
  }
}

export function useOptionsToken() {
  const chainId = useChainId()
  const { data: userBalances } = useUserBalances()

  if (!chainId || !userBalances) return { data: undefined, isLoading: !userBalances }
  return {
    data: findTokenBalance(userBalances, CONTRACTS.optionsToken[chainId]),
    isLoading: false,
  }
}

export function useBribeToken() {
  const chainId = useChainId()
  const { data: userBalances } = useUserBalances()

  if (!chainId || !userBalances) return { data: undefined, isLoading: !userBalances }
  return {
    data: findTokenBalance(userBalances, CONTRACTS.bribeVoteEscrowToken[chainId]),
    isLoading: false,
  }
}

interface ProtocolTokensResponse {
  protocolToken?: Asset
  optionsToken?: Asset
  bribeToken?: Asset
  totalValue: BigNumber
  isLoading: boolean
}

export function useProtocolTokens(): ProtocolTokensResponse {
  const { data: protocolToken, isLoading: isLoadingProtocol } = useProtocolToken()
  const { data: optionsToken, isLoading: isLoadingOptions } = useOptionsToken()
  const { data: bribeToken, isLoading: isLoadingBribe } = useBribeToken()

  return {
    protocolToken,
    optionsToken,
    bribeToken,
    totalValue: new BigNumber(protocolToken?.balance || 0)
      .plus(optionsToken?.balance || 0)
      .plus(bribeToken?.balance || 0),
    isLoading: isLoadingProtocol || isLoadingOptions || isLoadingBribe,
  }
}

export function useWrapNativeToken() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ amountWei, chainId }: { amountWei: bigint; chainId: number }) =>
      wrapNativeToken({ amountWei, chainId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
    },
  })
}
