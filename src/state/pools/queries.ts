import { serviceUrls } from '@/config'
import { Asset } from '@/state/assets'

import { Pool } from './types'

export async function fetchPools({ chainId, assets }: { chainId: number; assets: Asset[] }): Promise<Pool[]> {
  const response = await fetch(`${serviceUrls[chainId].backend}/tracking/pools`)
  if (!response.ok) {
    throw new Error('Failed to fetch pools, Network response was not ok')
  }
  const pools = await response.json()
  const combinedPools = pools?.map(pool => {
    const token0 = assets.find(asset => asset.address.toLowerCase() === pool.token0.address.toLowerCase())
    const token1 = assets.find(asset => asset.address.toLowerCase() === pool.token1.address.toLowerCase())
    return {
      ...pool,
      token0: { ...token0, ...pool.token0 },
      token1: { ...token1, ...pool.token1 },
    }
  })
  return combinedPools
}
