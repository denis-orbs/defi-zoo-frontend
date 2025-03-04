import { useMemo } from 'react'
import { zeroAddress } from 'viem'

import { useUserBalances } from '@/state/assets'

export const useCurrencyLogo = currency => {
  const { data: assets } = useUserBalances()
  return useMemo(
    () =>
      currency && assets
        ? assets.find(
            asset => asset.address.toLowerCase() === (currency.address ? currency.address.toLowerCase() : zeroAddress),
          )?.logoURI
        : null,
    [assets, currency],
  )
}

export const useCurrencyPrice = currency => {
  const { data: assets } = useUserBalances()
  return useMemo(
    () =>
      currency && assets
        ? assets?.find(
            asset => asset.address.toLowerCase() === (currency.address ? currency.address.toLowerCase() : zeroAddress),
          )?.price
        : null,
    [assets, currency],
  )
}

export const useLogoFromAddress = address => {
  const { data: assets } = useUserBalances()
  return useMemo(
    () =>
      assets?.find(asset => asset.address.toLowerCase() === address?.toLowerCase())?.logoURI ||
      'https://cdn.thena.fi/assets/UKNOWN.png',
    [assets, address],
  )
}
