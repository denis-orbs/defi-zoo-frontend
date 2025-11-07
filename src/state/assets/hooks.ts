import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import BigNumber from 'bignumber.js'
import { Address } from 'viem'
import { useAccount, useChainId } from 'wagmi'

import { getCorrectChainId } from '@/config'
import CONTRACTS from '@/config/contracts'
import { findTokenBalance } from '@/state/assets/utils'

import { approveToken, unwrapNativeToken, wrapNativeToken } from './mutations'
import {
  checkTokenAllowance,
  fetchAssets,
  fetchTokenByAddress,
  fetchUserAssets,
  fetchUserNativeBalance,
  fetchVerifiedAssets,
  // fetchVerifiedAssets,
} from './queries'
import { getImportedTokens } from './storage'
import { Asset } from './types'

/**
 * Hook to fetch and manage assets with background verification.
 * Implements a two-phase loading strategy:
 * 1. Quickly loads base assets from primary source
 * 2. Verifies assets against trusted source in background
 *
 * @returns {Object} Query object containing:
 * @returns {Asset[]} data - The current assets (verified if available, base otherwise)
 * @returns {boolean} isLoading - Loading state of the primary query
 * @returns {Error} error - Any errors from the primary query
 *
 * @example
 * ```tsx
 * const { data: assets, isLoading, error } = useAssets()
 * if (isLoading) return <Loading />
 * if (error) return <Error message={error.message} />
 * return <AssetList assets={assets} />
 * ```
 */
export function useAssets() {
  const chainId = useChainId()

  // Base assets query
  const baseAssetsQuery = useQuery<Asset[], Error>({
    queryKey: ['baseAssets', chainId],
    queryFn: () => fetchAssets({ chainId }),
  })

  const baseAssetsIsLoading = baseAssetsQuery.isLoading || baseAssetsQuery.isFetching || baseAssetsQuery.isRefetching

  // Sanity Check Verified assets query - runs in background
  const verifiedAssetsQuery = useQuery({
    queryKey: ['verifiedAssets', chainId, baseAssetsQuery?.data?.length],
    queryFn: () =>
      fetchVerifiedAssets({
        chainId,
        baseAssets: baseAssetsQuery.data ?? [],
      }),
    enabled: !!baseAssetsQuery.data && !baseAssetsIsLoading,
  })

  // Get imported tokens
  const importedTokens = chainId ? getImportedTokens(chainId) : []
  const hasChanges = verifiedAssetsQuery.data?.hasChanges
  const assetData = hasChanges ? verifiedAssetsQuery.data?.assets : baseAssetsQuery.data

  // Return combined query result with verified data taking precedence
  return {
    ...baseAssetsQuery,
    data: [...(assetData ?? []), ...importedTokens],
    queryKey: ['assets', chainId, importedTokens.length],
  }
}

/**
 * Hook to fetch and manage the native currency balance for the current account.
 *
 * @returns {Object} Query object containing:
 * @returns {Asset} data - The native currency asset with current balance
 * @returns {boolean} isLoading - Loading state of the query
 * @returns {Error} error - Any errors from the query
 */
export function useUserNativeBalance() {
  const chainId = useChainId()
  const { address } = useAccount()
  const { data: assets } = useAssets()
  return useQuery<Asset, Error>({
    queryKey: ['userBalances', chainId, address, assets?.length],
    queryFn: () => fetchUserNativeBalance({ chainId, assets, account: address }),
    enabled: !!assets && !!chainId,
    refetchInterval: 60_000, // refetch every 1 minute
  })
}

/**
 * Hook to fetch and manage all user balances including native and token balances.
 * Combines native balance with token balances into a single array.
 *
 * @returns {Object} Query object containing:
 * @returns {Asset[]} data - Array of assets with current balances
 * @returns {boolean} isLoading - Loading state of the query
 * @returns {Error} error - Any errors from the query
 */
export function useUserBalances() {
  const { address } = useAccount()
  const chainId = useChainId()
  const { data: nativeBalance } = useUserNativeBalance()
  const { data: assets } = useAssets()

  return useQuery<Asset[], Error>({
    queryKey: ['userBalances', chainId, address, nativeBalance, assets?.length],
    queryFn: async () => {
      if (!address) {
        return assets
      }
      const tokenBalances = await fetchUserAssets({ assets, account: address, chainId })
      return nativeBalance ? [nativeBalance, ...tokenBalances] : tokenBalances
    },
    placeholderData: prev => prev || assets,
    // Always require nativeBalance regardless of login status
    enabled: !!assets && (address ? !!nativeBalance : true),
    refetchInterval: 60_000,
  })
}

/**
 * Hook to fetch and manage a single asset by its address.
 *
 * @returns {Object} Query object containing:
 * @returns {Asset} data - The requested asset if found
 * @returns {boolean} isLoading - Loading state of the query
 * @returns {Error} error - Any errors from the query
 */
export function useAsset() {
  const { data: assets, ...rest } = useUserBalances()
  const { address } = useAccount()
  return {
    ...rest,
    data: assets?.find(asset => asset.address.toLowerCase() === address.toLowerCase()),
  }
}

/**
 * Hook to fetch and manage multiple assets by their addresses.
 *
 * @param {Object} params - Hook parameters
 * @param {string[]} params.addresses - Array of asset addresses to fetch
 * @returns {Object} Query object containing:
 * @returns {Asset[]} data - Array of requested assets if found
 * @returns {boolean} isLoading - Loading state of the query
 * @returns {Error} error - Any errors from the query
 */
export function useAssetsByAddresses({ addresses }: { addresses: string[] }) {
  const { data: assets, ...rest } = useUserBalances()
  return {
    ...rest,
    data:
      assets?.filter(asset => addresses?.some(address => address?.toLowerCase() === asset?.address?.toLowerCase())) ??
      [],
  }
}

/**
 * Hook to check token allowance for a spender.
 *
 * @param {Object} params - Hook parameters
 * @param {Address} params.tokenAddress - The token contract address
 * @param {Address} params.spender - The spender address to check allowance for
 * @param {string} params.amount - The amount to check allowance against
 * @returns {Object} Query object containing:
 * @returns {boolean} data - Whether the allowance is sufficient
 * @returns {boolean} isLoading - Loading state of the query
 * @returns {Error} error - Any errors from the query
 */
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

/**
 * Hook to approve token spending.
 * Invalidates relevant queries after successful approval.
 *
 * @returns {Object} Mutation object for approving tokens
 */
export function useApproveToken() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      tokenAddress,
      spender,
      amount,
      symbol,
      useInfiniteApproval,
      addBuffer,
    }: {
      tokenAddress: Address
      spender: Address
      amount: string
      symbol: string
      useInfiniteApproval?: boolean
      addBuffer?: boolean
    }) =>
      approveToken({
        tokenAddress,
        spender,
        amount,
        symbol,
        useInfiniteApproval,
        addBuffer,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['checkTokenAllowance'] })
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
    },
  })
}

/**
 * Hook to fetch and manage the protocol token balance.
 *
 * @returns {Object} containing:
 * @returns {Asset} data - The protocol token with current balance
 * @returns {boolean} isLoading - Loading state
 */
export function useProtocolToken() {
  const chainId = useChainId()
  const { data: userBalances } = useUserBalances()
  const correctChainId = getCorrectChainId(chainId)

  if (!chainId || !userBalances) return { data: undefined, isLoading: !userBalances }
  return {
    data: findTokenBalance(userBalances, CONTRACTS.protocolToken[correctChainId]),
    isLoading: false,
  }
}

/**
 * Hook to fetch and manage the options token balance.
 *
 * @returns {Object} containing:
 * @returns {Asset} data - The options token with current balance
 * @returns {boolean} isLoading - Loading state
 */
export function useOptionsToken() {
  const chainId = useChainId()
  const { data: userBalances } = useUserBalances()

  if (!chainId || !userBalances) return { data: undefined, isLoading: !userBalances }
  return {
    data: findTokenBalance(userBalances, CONTRACTS.optionsToken[chainId]),
    isLoading: false,
  }
}

/**
 * Hook to fetch and manage the bribe token balance.
 *
 * @returns {Object} containing:
 * @returns {Asset} data - The bribe token with current balance
 * @returns {boolean} isLoading - Loading state
 */
export function useBribeToken() {
  const chainId = useChainId()
  const { data: userBalances } = useUserBalances()

  if (!chainId || !userBalances) return { data: undefined, isLoading: !userBalances }
  return {
    data: findTokenBalance(userBalances, CONTRACTS.bribeVoteEscrowToken[chainId]),
    isLoading: false,
  }
}

/**
 * Interface for the protocol tokens response
 */
interface ProtocolTokensResponse {
  protocolToken?: Asset
  optionsToken?: Asset
  bribeToken?: Asset
  totalValue: BigNumber
  isLoading: boolean
}

/**
 * Hook to fetch and manage all protocol-related token balances.
 * Combines protocol, options, and bribe token balances.
 *
 * @returns {ProtocolTokensResponse} Combined protocol tokens data and state
 */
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

/**
 * Hook to wrap native tokens.
 * Invalidates relevant queries after successful wrapping.
 *
 * @returns {Object} Mutation object for wrapping native tokens
 */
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

/**
 * Hook to unwrap native tokens.
 * Invalidates relevant queries after successful unwrapping.
 *
 * @returns {Object} Mutation object for unwrapping native tokens
 */
export function useUnwrapNativeToken() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ amountWei, chainId }: { amountWei: bigint; chainId: number }) =>
      unwrapNativeToken({ amountWei, chainId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
    },
  })
}

/**
 * Hook to fetch token data by address.
 *
 * @param {Object} params - Hook parameters
 * @param {Address} params.address - The token contract address
 * @returns {Object} Query object containing:
 * @returns {Asset} data - The token data if found
 * @returns {boolean} isLoading - Loading state of the query
 * @returns {Error} error - Any errors from the query
 */
export function useTokenByAddress({ address }: { address: Address }) {
  const chainId = useChainId()
  return useQuery<Asset, Error>({
    queryKey: ['tokenByAddress', chainId, address],
    queryFn: () => fetchTokenByAddress({ address, chainId }),
    enabled: !!chainId && !!address,
  })
}
