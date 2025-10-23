import { ADDRESS_ZERO, Currency, ExtendedNative } from '@cryptoalgebra/custom-pools-sdk'
import { Address } from 'viem'
import { useChainId } from 'wagmi'

import { NATIVE_CURRENCY, WRAPPED_NATIVE } from '@/config'

import { useAlgebraToken } from './useAlgebraToken'

export function useCurrency(
  address: Address | undefined,
  asNative: boolean = true,
): Currency | ExtendedNative | undefined {
  const chainId = useChainId()

  const nativeCurrency = NATIVE_CURRENCY[chainId]
  const wrappedNative = WRAPPED_NATIVE[chainId]

  const isWNative = address?.toLowerCase() === wrappedNative?.address?.toLowerCase()
  const isNative = address === ADDRESS_ZERO

  const token = useAlgebraToken(isNative || isWNative ? ADDRESS_ZERO : address, chainId)

  const extendedEther = ExtendedNative.onChain(chainId, nativeCurrency.symbol, nativeCurrency.name)

  if (asNative) return isNative || isWNative ? extendedEther : token

  if (isWNative) return extendedEther.wrapped

  return isNative ? extendedEther : token
}
