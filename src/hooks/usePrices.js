import { useEffect, useMemo, useState } from 'react'
import { useChainId } from 'wagmi'

import { CONTRACTS } from '@/config'
import { useAssets } from '@/state/assets'

const usePrices = () => {
  const [prices, setPrices] = useState({
    PROJECT_TOKEN: 0,
    OPTIONS_TOKEN: 0,
    NATIVE: 0,
  })
  const { data: assets } = useAssets()
  const chainId = useChainId()

  const findAssetPrice = useMemo(() => {
    if (!assets?.length || !chainId) return prices

    const projectAsset = assets.find(
      asset => asset.address.toLowerCase() === CONTRACTS.protocolToken[chainId]?.toLowerCase(),
    )
    const optionAsset = assets.find(
      asset => asset.address.toLowerCase() === CONTRACTS.optionsToken[chainId]?.toLowerCase(),
    )
    const nativeAsset = assets.find(
      asset => asset.address.toLowerCase() === CONTRACTS.wrappedNative[chainId]?.toLowerCase(),
    )

    return {
      PROJECT_TOKEN: projectAsset?.price || prices.PROJECT_TOKEN,
      OPTIONS_TOKEN: optionAsset?.price || prices.OPTIONS_TOKEN,
      NATIVE: nativeAsset?.price || prices.NATIVE,
    }
  }, [assets, chainId, prices])

  useEffect(() => {
    if (
      findAssetPrice.PROJECT_TOKEN !== prices.PROJECT_TOKEN ||
      findAssetPrice.OPTIONS_TOKEN !== prices.OPTIONS_TOKEN ||
      findAssetPrice.NATIVE !== prices.NATIVE
    ) {
      setPrices(findAssetPrice)
    }
  }, [findAssetPrice, prices])

  return prices
}

export const useTokenPrice = address => {
  const [price, setPrice] = useState(0)
  const { data: assets } = useAssets()

  useEffect(() => {
    if (assets?.length > 0 && address) {
      const asset = assets.find(ele => ele.address.toLowerCase() === address.toLowerCase())
      if (asset?.price !== price) {
        setPrice(asset ? asset.price : 0)
      }
    }
  }, [assets, address, price])

  return price
}

export default usePrices
