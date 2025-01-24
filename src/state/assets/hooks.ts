import { useMutation, useQuery } from '@tanstack/react-query'
import BigNumber from 'bignumber.js'
import { v4 as uuidv4 } from 'uuid'
import { Address } from 'viem'
import { useAccount, useChainId } from 'wagmi'

import CONTRACTS from '@/config/contracts'
import { TXN_STATUS } from '@/constant'
import { findTokenBalance } from '@/state/assets/utils'
import { useTxn } from '@/stateV1/transactions/hooks'

import { approveToken } from './mutations'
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
  const { chainId, address } = useAccount()
  return useQuery<Asset, Error>({
    queryKey: ['userBalances', chainId, address],
    queryFn: () => fetchUserNativeBalance({ chainId, account: address }),
  })
}

export function useUserBalances() {
  const { address } = useAccount()
  const chainId = useChainId()
  const { data: nativeBalance } = useUserNativeBalance()
  const { data: assets } = useAssets()
  return useQuery<Asset[], Error>({
    queryKey: ['userBalances', chainId, address, assets?.length],
    queryFn: async () => {
      if (!address) return assets ?? []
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
  const { startTxn, endTxn } = useTxn()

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
    }) => {
      const key = uuidv4()

      try {
        startTxn({
          key,
          title: `Approve ${symbol}`,
          transactions: {
            [key]: {
              desc: `Approve ${symbol} for trading`,
              status: TXN_STATUS.PENDING,
              hash: null,
            },
          },
        })

        const hash = await approveToken({
          tokenAddress,
          spender,
          amount,
        })

        endTxn({
          key,
          final: 'Approve Successful',
          link: '',
        })

        return hash
      } catch (error) {
        endTxn({
          key,
          final: 'Approve Failed',
          link: '',
        })
        throw error
      }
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
