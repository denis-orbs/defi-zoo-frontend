import { useMutation, useQuery } from '@tanstack/react-query'
import BigNumber from 'bignumber.js'
import { v4 as uuidv4 } from 'uuid'
import { Address } from 'viem'
import { useAccount } from 'wagmi'

import CONTRACTS from '@/config/contracts'
import { TXN_STATUS } from '@/constant'
import { findTokenBalance } from '@/state/assets/utils'
import { useTxn } from '@/stateV1/transactions/hooks'

import { approveToken } from './mutations'
import { checkTokenAllowance, fetchAssets, fetchUserAssets, fetchUserNativeBalance } from './queries'
import { Asset } from './types'

export function useAssets() {
  const { chainId } = useAccount()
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
    queryKey: ['userNativeBalance', chainId, address],
    queryFn: () => fetchUserNativeBalance({ chainId, account: address }),
  })
}

export function useUserBalances() {
  const { chainId, address } = useAccount()
  const { data: nativeBalance } = useUserNativeBalance()
  const { data: assets } = useAssets()

  return useQuery<Asset[], Error>({
    queryKey: ['userBalances', chainId, address, assets?.length],
    queryFn: async () => {
      const tokenBalances = await fetchUserAssets({ assets, account: address })
      return nativeBalance ? [nativeBalance, ...tokenBalances] : tokenBalances
    },
    enabled: !!assets && !!nativeBalance,
  })
}

export function useAsset() {
  const { data: assets, ...rest } = useAssets()
  const { address } = useAccount()
  return {
    ...rest,
    data: assets?.find(asset => asset.address.toLowerCase() === address.toLowerCase()),
  }
}

export function useAssetsByAddresses({ addresses }: { addresses: string[] }) {
  const { data: assets, ...rest } = useAssets()
  return {
    ...rest,
    data:
      assets?.filter(asset => addresses.some(address => address.toLowerCase() === asset.address.toLowerCase())) ?? [],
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
  const { chainId } = useAccount()
  const { data: userBalances } = useUserBalances()

  return useQuery<Asset | undefined>({
    queryKey: ['protocolToken', chainId],
    queryFn: () => {
      if (!chainId || !userBalances) return undefined
      return findTokenBalance(userBalances, CONTRACTS.protocolToken[chainId])
    },
    enabled: !!chainId && !!userBalances,
  })
}

export function useOptionsToken() {
  const { chainId } = useAccount()
  const { data: userBalances } = useUserBalances()

  return useQuery<Asset | undefined>({
    queryKey: ['optionsToken', chainId],
    queryFn: () => {
      if (!chainId || !userBalances) return undefined
      return findTokenBalance(userBalances, CONTRACTS.optionsToken[chainId])
    },
    enabled: !!chainId && !!userBalances,
  })
}

export function useBribeToken() {
  const { chainId } = useAccount()
  const { data: userBalances } = useUserBalances()

  return useQuery<Asset | undefined>({
    queryKey: ['bribeToken', chainId],
    queryFn: () => {
      if (!chainId || !userBalances) return undefined
      return findTokenBalance(userBalances, CONTRACTS.bribeVoteEscrowToken[chainId])
    },
    enabled: !!chainId && !!userBalances,
  })
}

interface ProtocolTokensResponse {
  protocolToken?: Asset
  optionsToken?: Asset
  bribeToken?: Asset
  totalValue: BigNumber
}

export function useProtocolTokens(): ProtocolTokensResponse {
  const { data: protocolToken } = useProtocolToken()
  const { data: optionsToken } = useOptionsToken()
  const { data: bribeToken } = useBribeToken()

  return {
    protocolToken,
    optionsToken,
    bribeToken,
    totalValue: new BigNumber(protocolToken?.balance || 0)
      .plus(optionsToken?.balance || 0)
      .plus(bribeToken?.balance || 0),
  }
}
