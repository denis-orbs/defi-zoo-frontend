import { serviceUrls } from '@/config'
import { Asset } from '@/state/assets'

import { Pair } from './types'

export async function fetchPairs({ chainId, assets }: { chainId: number; assets: Asset[] }): Promise<Pair[]> {
  const response = await fetch(`${serviceUrls[chainId].backend}/tracking/topPairs`)
  if (!response.ok) {
    throw new Error('Failed to fetch pairs, Network response was not ok')
  }
  const { data: pairs } = await response.json()

  // Combine pair data with asset data
  const combinedPairs = pairs?.map(pair => {
    const token0 = assets.find(asset => asset.address.toLowerCase() === pair.token0.toLowerCase())
    const token1 = assets.find(asset => asset.address.toLowerCase() === pair.token1.toLowerCase())

    return {
      ...pair,
      token0: { ...token0, ...pair.token0 },
      token1: { ...token1, ...pair.token1 },
    }
  })

  return combinedPairs
}
