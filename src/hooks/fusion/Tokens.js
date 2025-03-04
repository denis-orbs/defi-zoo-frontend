import { useMemo } from 'react'
import { zeroAddress } from 'viem'
import { useChainId } from 'wagmi'

import { NATIVE_CURRENCY } from '@/config'
import { STABLE_ADDRESSES } from '@/config/routing'
import { NATIVE, Token } from '@/lib/sdk'
import { useAssets } from '@/state/assets'

// undefined if invalid or does not exist
// otherwise returns the token
export function useToken(tokenAddress) {
  const { data: assets } = useAssets()

  return useMemo(() => {
    if (!tokenAddress) return undefined
    const asset = assets?.find(item => item.address.toLowerCase() === tokenAddress.toLowerCase())
    if (!asset) return undefined
    return new Token(asset.chainId, asset.address, asset.decimals, asset.symbol, asset.name)
  }, [assets, tokenAddress])
}

export const useCurrency = currencyId => {
  const chainId = useChainId()
  const isNative =
    currencyId?.toUpperCase() === NATIVE_CURRENCY[chainId].symbol.toUpperCase() ||
    currencyId?.toLowerCase() === zeroAddress
  const token = useToken(isNative ? undefined : currencyId)
  return isNative ? NATIVE.onChain(chainId) : token
}

export const useStableTokens = () => {
  const { data: assets } = useAssets()
  return useMemo(
    () =>
      assets?.length > 0
        ? assets
            .filter(item =>
              Object.values(STABLE_ADDRESSES[item.chainId]).find(
                asset => asset.toLowerCase() === item.address.toLowerCase(),
              ),
            )
            .map(stable => new Token(stable.chainId, stable.address, stable.decimals, stable.symbol, stable.name))
        : [],
    [assets],
  )
}
