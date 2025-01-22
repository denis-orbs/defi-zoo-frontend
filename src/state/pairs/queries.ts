import BigNumber from 'bignumber.js'

import { serviceUrls } from '@/config'
import { PAIR_TYPES } from '@/constant'
import { formatAmount } from '@/lib/utils'
import { Asset } from '@/state/assets'
import { Pool } from '@/state/pools'

import { BasePair, Pair } from './types'

export async function fetchPairs({ chainId, assets }: { chainId: number; assets: Asset[] }): Promise<BasePair[]> {
  const response = await fetch(`${serviceUrls[chainId].backend}/tracking/topPairs`)
  if (!response.ok) {
    throw new Error('Failed to fetch pairs, Network response was not ok')
  }
  const { data: pairs } = await response.json()

  // Combine pair data with asset data
  const combinedPairs = pairs
    ?.map(pair => {
      const token0 = assets.find(asset => asset.address.toLowerCase() === pair.token0.toLowerCase())
      const token1 = assets.find(asset => asset.address.toLowerCase() === pair.token1.toLowerCase())

      if (!token0 || !token1) return null

      return {
        ...pair,
        token0,
        token1,
      }
    })
    .filter(Boolean)

  return combinedPairs
}

export async function buildPairs({
  basePairs,
  assets,
  pools,
}: {
  basePairs: BasePair[]
  assets: Asset[]
  pools: Pool[]
}): Promise<Pair[]> {
  if (!assets?.length || !pools?.length || !basePairs?.length) {
    return []
  }

  return basePairs.map(pair => {
    const asset0 = assets.find(asset => asset.address.toLowerCase() === pair.token0.address.toLowerCase())
    const asset1 = assets.find(asset => asset.address.toLowerCase() === pair.token1.address.toLowerCase())
    const symbol0 = asset0?.symbol === 'WETH' ? 'ETH' : asset0?.symbol || 'UNKNOWN'
    const symbol1 = asset1?.symbol === 'WETH' ? 'ETH' : asset1?.symbol || 'UNKNOWN'

    // Find all matching pools for this pair
    const matchingPools = pools
      .filter(pool => {
        // First check exact pair address match
        if (
          pool.pairAddress?.toLowerCase() === pair.address?.toLowerCase() ||
          pool.address?.toLowerCase() === pair.address?.toLowerCase()
        ) {
          return true
        }

        // Then check token matches and type
        const token0Match = pool.token0.address.toLowerCase() === pair.token0.address.toLowerCase()
        const token1Match = pool.token1.address.toLowerCase() === pair.token1.address.toLowerCase()
        const reverseMatch =
          pool.token0.address.toLowerCase() === pair.token1.address.toLowerCase() &&
          pool.token1.address.toLowerCase() === pair.token0.address.toLowerCase()
        const typeMatch =
          (pair.isFusion && pool.type.includes('Elastic')) ||
          (pair.isStable && pool.type === 'Stable') ||
          (!pair.isFusion && !pair.isStable && pool.type === 'Classic')

        return ((token0Match && token1Match) || reverseMatch) && typeMatch
      })
      .filter(pool => pool.gauge?.isAlive !== false && new BigNumber(pool.gauge?.apr || 0).gt(0))
      .sort((a, b) => new BigNumber(b.gauge?.apr || 0).minus(new BigNumber(a.gauge?.apr || 0)).toNumber())

    const validAprs = matchingPools.map(pool => new BigNumber(pool.gauge?.apr || 0)).filter(apr => apr.gt(0))

    const highApr = validAprs.length > 0 ? validAprs[0].toNumber() : 0
    const lowApr = validAprs.length > 0 ? validAprs[validAprs.length - 1].toNumber() : 0

    const apr =
      validAprs.length === 0
        ? '0%'
        : validAprs.length === 1
          ? `${formatAmount(highApr)}%`
          : `${formatAmount(lowApr)} ~ ${formatAmount(highApr)}%`

    return {
      ...pair,
      type: pair.isFusion ? PAIR_TYPES.LSD : pair.isStable ? PAIR_TYPES.STABLE : PAIR_TYPES.CLASSIC,
      symbol: `${symbol0}/${symbol1}`,
      token0: asset0,
      token1: asset1,
      apr,
      lowApr,
      highApr,
      subpools: matchingPools.map(pool => ({
        address: pool.address,
        type: pool.type,
        title: pool.title || pool.type,
        tvlUSD: Number(pool.tvl || 0),
        reserve0: Number(pool.token0?.reserve || 0),
        reserve1: Number(pool.token1?.reserve || 0),
        tvl: Number(pool.totalSupply || 0),
        gauge: pool.gauge,
        token0: pool.token0,
        token1: pool.token1,
        account: pool?.account,
      })),
    }
  })
}
