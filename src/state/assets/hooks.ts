import { useQuery } from '@tanstack/react-query'
import { Address } from 'viem'

import { fetchAssets, fetchUserAssets, fetchUserNativeBalance } from './queries'
import { Asset } from './types'

export function useAssets({ chainId }: { chainId: number }) {
  return useQuery<Asset[], Error>({
    queryKey: ['assets', chainId],
    queryFn: () => fetchAssets({ chainId }),
  })
}

export function useUserNativeBalance({ chainId, account }: { chainId: number; account?: Address }) {
  return useQuery<Asset, Error>({
    queryKey: ['userNativeBalance', chainId, account],
    queryFn: () => fetchUserNativeBalance({ chainId, account }),
  })
}

export function useUserBalances({ chainId, account }: { chainId: number; account: Address }) {
  const { data: nativeBalance } = useUserNativeBalance({ chainId, account })
  const { data: assets } = useAssets({ chainId })

  return useQuery<Asset[], Error>({
    queryKey: ['userBalances', chainId, account],
    queryFn: async () => {
      const tokenBalances = await fetchUserAssets({ assets, account })
      return nativeBalance ? [nativeBalance, ...tokenBalances] : tokenBalances
    },
    enabled: !!assets && !!nativeBalance,
  })
}

export function useAsset({ chainId, address }: { chainId: number; address: string }) {
  const { data: assets, ...rest } = useAssets({ chainId })
  return {
    ...rest,
    data: assets?.find(asset => asset.address.toLowerCase() === address.toLowerCase()),
  }
}

export function useAssetsByAddresses({ chainId, addresses }: { chainId: number; addresses: string[] }) {
  const { data: assets, ...rest } = useAssets({ chainId })
  return {
    ...rest,
    data:
      assets?.filter(asset => addresses.some(address => address.toLowerCase() === asset.address.toLowerCase())) ?? [],
  }
}
