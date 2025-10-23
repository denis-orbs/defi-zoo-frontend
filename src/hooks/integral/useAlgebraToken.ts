import { ADDRESS_ZERO, ExtendedNative, Token } from '@cryptoalgebra/custom-pools-sdk'
import { useMemo } from 'react'
import { Address } from 'viem'

import { NATIVE_CURRENCY } from '@/config'
import { useToken } from '@/hooks/fusion/Tokens'

export function useAlgebraToken(address: Address | undefined, chainId: number) {
  const nativeCurrency = NATIVE_CURRENCY[chainId]

  const tokenData = useToken(address)

  return useMemo(() => {
    if (!address) {
      return
    }

    if (address === ADDRESS_ZERO) {
      const extendedNative = ExtendedNative.onChain(chainId, nativeCurrency.symbol, nativeCurrency.name)
      return extendedNative
    }

    if (!tokenData) {
      return undefined
    }

    const { symbol, name, decimals } = tokenData
    const token = new Token(chainId, address, decimals, symbol, name)
    return token
  }, [address, tokenData, chainId, nativeCurrency])
}
