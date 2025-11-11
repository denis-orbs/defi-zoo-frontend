import { Currency, CurrencyAmount, Field } from '@cryptoalgebra/custom-pools-sdk'
import { useMemo } from 'react'
import { Address } from 'viem'
import { useBalance } from 'wagmi'

interface Params {
  account?: Address
  currencyA?: Currency
  currencyB?: Currency
}

export function useCombinedCurrencyBalances({ account, currencyA, currencyB }: Params): {
  [field in Field]?: CurrencyAmount<Currency>
} {
  const { data: primaryBalanceA } = useBalance({
    address: account,
    token: currencyA?.isNative ? undefined : (currencyA?.wrapped?.address as Address),
  })
  const { data: primaryBalanceB } = useBalance({
    address: account,
    token: currencyB?.isNative ? undefined : (currencyB?.wrapped?.address as Address),
  })

  // Fetch wrapped balances only when the currency is native
  const { data: wrappedBalanceA } = useBalance({
    address: account,
    token: currencyA?.isNative ? (currencyA?.wrapped?.address as Address) : undefined,
  })
  const { data: wrappedBalanceB } = useBalance({
    address: account,
    token: currencyB?.isNative ? (currencyB?.wrapped?.address as Address) : undefined,
  })

  const balances = useMemo(() => {
    const totalRawA = currencyA?.isNative
      ? (primaryBalanceA?.value ?? 0n) + (wrappedBalanceA?.value ?? 0n)
      : (primaryBalanceA?.value ?? 0n)

    const totalRawB = currencyB?.isNative
      ? (primaryBalanceB?.value ?? 0n) + (wrappedBalanceB?.value ?? 0n)
      : (primaryBalanceB?.value ?? 0n)

    const balanceACurrency =
      currencyA && totalRawA !== undefined ? CurrencyAmount.fromRawAmount(currencyA, totalRawA.toString()) : undefined

    const balanceBCurrency =
      currencyB && totalRawB !== undefined ? CurrencyAmount.fromRawAmount(currencyB, totalRawB.toString()) : undefined

    return {
      [Field.CURRENCY_A]: balanceACurrency,
      [Field.CURRENCY_B]: balanceBCurrency,
    }
  }, [currencyA, currencyB, primaryBalanceA, primaryBalanceB, wrappedBalanceA, wrappedBalanceB])

  return balances
}
