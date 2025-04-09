import { useEffect, useState } from 'react'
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

  useEffect(() => {
    if (assets.length > 0) {
      const projectAsset = assets.find(
        asset => asset.address.toLowerCase() === CONTRACTS.protocolToken[chainId].toLowerCase(),
      )
      const optionAsset = assets.find(
        asset => asset.address.toLowerCase() === CONTRACTS.optionsToken[chainId].toLowerCase(),
      )
      const nativeAsset = assets.find(
        asset => asset.address.toLowerCase() === CONTRACTS.wrappedNative[chainId].toLowerCase(),
      )
      // TODO: Check these hardcoded addresses. Vasuveda's edit: did stuff here
      setPrices({
        PROJECT_TOKEN: projectAsset?.price || 0,
        OPTIONS_TOKEN: optionAsset?.price || 0,
        NATIVE: nativeAsset?.price || 0,
      })
    }
  }, [assets, chainId])

  return prices
}

export const useTokenPrice = address => {
  const [price, setPrice] = useState(0)
  const { data: assets } = useAssets()

  useEffect(() => {
    if (assets.length > 0) {
      const asset = assets.find(ele => ele.address.toLowerCase() === address.toLowerCase())
      setPrice(asset ? asset.price : 0)
    }
  }, [assets, address])

  return price
}

export default usePrices
