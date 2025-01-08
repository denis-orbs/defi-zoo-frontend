import { useMemo } from 'react'

import { NATIVE_CURRENCY } from '@/config/tokens'
import { useAssets } from '@/context/assetsContext'
import { CurrencyAmount, JSBI, NATIVE } from '@/lib/sdk'
import { toWei } from '@/lib/utils'

export function useCurrencyBalances(currencies) {
  const assets = useAssets()

  return useMemo(
    () =>
      currencies.map(currency => {
        if (!currency) return undefined
        if (currency.isToken) {
          const { address } = currency
          if (!address) return undefined
          const found = assets.find(asset => asset.address.toLowerCase() === address.toLowerCase())
          const amount =
            found && found.balance ? JSBI.BigInt(toWei(found.balance, found.decimals).toString(10)) : undefined
          return amount ? CurrencyAmount.fromRawAmount(currency, amount) : undefined
        }
        if (currency.isNative) {
          const found = assets.find(asset => asset.address === NATIVE_CURRENCY[currency.chainId].symbol)
          if (!found) return undefined
          const val = toWei(found.balance).toString(10)
          return CurrencyAmount.fromRawAmount(NATIVE.onChain(found.chainId), JSBI.BigInt(val))
        }
        return undefined
      }) ?? [],
    [assets, currencies],
  )
}

export function useCurrencyBalance(currency) {
  return useCurrencyBalances([currency])[0]
}
