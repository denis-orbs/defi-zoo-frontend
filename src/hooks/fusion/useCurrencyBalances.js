import { useMemo } from 'react'

import { CurrencyAmount, JSBI, NATIVE } from '@/lib/sdk'
import { useUserBalances } from '@/state/assets'

export function useCurrencyBalances(currencies) {
  const { data: assets } = useUserBalances()
  console.log('assets', assets)

  return useMemo(
    () =>
      currencies.map(currency => {
        if (!currency) return undefined
        if (currency.isToken) {
          const { address } = currency
          if (!address) return undefined
          const found = assets?.find(asset => asset.address.toLowerCase() === address.toLowerCase())
          const amount = found && found.balance ? found.balance : undefined
          return amount ? CurrencyAmount.fromRawAmount(currency, amount) : undefined
        }
        if (currency.isNative) {
          const found = assets?.find(asset => asset.isNative)
          if (!found) return undefined
          const val = found.balance
          return CurrencyAmount.fromRawAmount(NATIVE.onChain(found.chainId), JSBI.BigInt(val ?? 0))
        }
        return undefined
      }) ?? [],
    [assets, currencies],
  )
}

export function useCurrencyBalance(currency) {
  return useCurrencyBalances([currency])[0]
}
