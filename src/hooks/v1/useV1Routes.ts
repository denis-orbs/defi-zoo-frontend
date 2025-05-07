import { useMemo } from 'react'
import { useChainId } from 'wagmi'

import { BASES_TO_CHECK_TRADES_AGAINST } from '@/config/routing'
import { Currency, CurrencyAmount } from '@/lib/sdk'

export interface V1Route {
  from: string
  to: string
  stable: boolean
}

export function useV1Routes(
  amountIn: CurrencyAmount<Currency> | undefined,
  currencyOut: Currency | undefined,
  useMultihop = true,
) {
  const chainId = useChainId()

  return useMemo(() => {
    if (!amountIn || !currencyOut) return []

    const bases = BASES_TO_CHECK_TRADES_AGAINST[chainId].filter(
      base =>
        base.address.toLowerCase() !== amountIn.currency.wrapped.address.toLowerCase() &&
        base.address.toLowerCase() !== currencyOut.wrapped.address.toLowerCase(),
    )

    // Build all possible routes
    const allRoutes: V1Route[][] = [
      [{ from: amountIn.currency.wrapped.address, to: currencyOut.wrapped.address, stable: true }],
      [{ from: amountIn.currency.wrapped.address, to: currencyOut.wrapped.address, stable: false }],
    ]

    if (useMultihop) {
      bases.forEach(base => {
        const hops = [
          [
            { from: amountIn.currency.wrapped.address, to: base.address, stable: true },
            { from: base.address, to: currencyOut.wrapped.address, stable: true },
          ],
          // ... other single hop combinations
        ]
        allRoutes.push(...hops)

        bases.forEach(secondBase => {
          if (base.address !== secondBase.address) {
            const doubleHops = [true, false].flatMap(stable1 =>
              [true, false].flatMap(stable2 =>
                [true, false].map(stable3 => [
                  { from: amountIn.currency.wrapped.address, to: base.address, stable: stable1 },
                  { from: base.address, to: secondBase.address, stable: stable2 },
                  { from: secondBase.address, to: currencyOut.wrapped.address, stable: stable3 },
                ]),
              ),
            )
            allRoutes.push(...doubleHops)
          }
        })
      })
    }

    console.log('allRoutes', allRoutes)

    return allRoutes
  }, [amountIn, currencyOut, chainId, useMultihop])
}
