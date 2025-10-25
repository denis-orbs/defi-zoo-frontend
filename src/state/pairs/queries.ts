import BigNumber from 'bignumber.js'

import { NATIVE_CURRENCY, serviceUrls, WRAPPED_NATIVE } from '@/config'
import { PAIR_TYPES } from '@/constant'
import { formatAmount } from '@/lib/utils'
import { Asset } from '@/state/assets'
import { Manager, Pool } from '@/state/pools/types'

import { BasePair, Pair } from './types'

export async function fetchPairs({
  chainId,
  assets,
  query,
}: {
  chainId: number
  assets: Asset[]
  query?: string
}): Promise<BasePair[]> {
  const url = `${serviceUrls[chainId].backend}/stats/topPairs${query ? `?${query}` : ''}`
  const response = await fetch(url)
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
  chainId,
}: {
  basePairs: BasePair[]
  assets: Asset[]
  pools: Pool[]
  chainId: number
}): Promise<Pair[]> {
  if (!assets?.length || !pools?.length || !basePairs?.length) {
    return []
  }

  return basePairs.map(pair => {
    const asset0 = assets.find(asset => asset.address.toLowerCase() === pair.token0.address.toLowerCase())
    const asset1 = assets.find(asset => asset.address.toLowerCase() === pair.token1.address.toLowerCase())
    const symbol0 =
      asset0?.symbol === WRAPPED_NATIVE[chainId].symbol ? NATIVE_CURRENCY[chainId].symbol : asset0?.symbol || ''
    const symbol1 =
      asset1?.symbol === WRAPPED_NATIVE[chainId].symbol ? NATIVE_CURRENCY[chainId].symbol : asset1?.symbol || ''

    // Enrich tokens with reserve information from the pair
    const token0 = {
      ...asset0,
      reserve: pair.reserve0,
    }

    const token1 = {
      ...asset1,
      reserve: pair.reserve1,
    }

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
          (pair.type !== PAIR_TYPES.INTEGRAL &&
            ((pair.isFusion && pool.manager !== Manager.CLASSIC) ||
              (!pair.isFusion &&
                !pair.isStable &&
                pool.manager === Manager.CLASSIC &&
                pool.type === PAIR_TYPES.VOLATILE) ||
              (!pair.isFusion &&
                pair.isStable &&
                pool.manager === Manager.CLASSIC &&
                pool.type === PAIR_TYPES.STABLE))) ||
          (pair.type === PAIR_TYPES.INTEGRAL && pool.isFusion && pool.isGamma)

        return ((token0Match && token1Match) || reverseMatch) && typeMatch
      })
      .filter(pool => {
        const hasAliveGauge = pool.gauge?.isAlive !== false

        const hasValidExtraReward = pool.extraRewards?.some(reward => reward.isFinished === false && reward.apr > 0)

        const hasIntegralApr =
          pool.type?.toLowerCase() === PAIR_TYPES.INTEGRAL.toLowerCase() &&
          (pool.apr > 0 || pool.highApr > 0 || pool.lowApr > 0)

        const hasUserPosition = pool.account?.totalLp && new BigNumber(pool.account.totalLp).gt(0)
        const hasUserPositionIntegral = pool.positions?.some(
          position => position.totalLp && new BigNumber(position.totalLp).gt(0),
        )

        const manager = ['Gamma', 'Ichi'].includes(pool.manager)
        return (
          hasAliveGauge ||
          hasValidExtraReward ||
          hasIntegralApr ||
          hasUserPosition ||
          hasUserPositionIntegral ||
          manager
        )
      })
      .sort((a, b) => {
        const aprA = new BigNumber(a.gauge?.apr || 0).plus(
          (a.extraRewards || [])
            .filter(r => r.isFinished === false && r.apr > 0)
            .reduce((sum, r) => sum.plus(r.apr), new BigNumber(0)),
        )

        const aprB = new BigNumber(b.gauge?.apr || 0).plus(
          (b.extraRewards || [])
            .filter(r => r.isFinished === false && r.apr > 0)
            .reduce((sum, r) => sum.plus(r.apr), new BigNumber(0)),
        )

        return aprB.minus(aprA).toNumber()
      })

    const validAprs = matchingPools
      .map(pool => {
        let baseApr = new BigNumber(0)

        if (pool.type?.toLowerCase() === PAIR_TYPES.INTEGRAL.toLowerCase()) {
          baseApr = new BigNumber(pool.apr || pool.highApr || pool.lowApr || 0)
        } else {
          baseApr = new BigNumber(pool.gauge?.apr || 0)
        }

        const extraApr = (pool.extraRewards || [])
          .filter(r => r.isFinished === false && r.apr > 0)
          .reduce((sum, r) => sum.plus(r.apr), new BigNumber(0))

        return baseApr.plus(extraApr)
      })
      .filter(apr => apr.gt(0))

    const highApr = validAprs.length > 0 ? validAprs[0].toNumber() : 0
    const lowApr = validAprs.length > 0 ? validAprs[validAprs.length - 1].toNumber() : 0
    const points = matchingPools.find(pool => pool.points?.length > 0)

    const apr =
      validAprs.length === 0
        ? '0%'
        : validAprs.length === 1
          ? `${formatAmount(highApr)}%`
          : `${formatAmount(lowApr)} ~ ${formatAmount(highApr)}%`

    const maxMultiplier = matchingPools.reduce(
      (max, pool) =>
        Math.max(
          max,
          pool.points && pool.points.length > 0
            ? pool.points.reduce((maxPointsMultiplier, point) => Math.max(maxPointsMultiplier, point.multiplier), 0) ||
                0
            : 0,
        ),
      0,
    )

    return {
      ...pair,
      type: pair.isFusion
        ? PAIR_TYPES.LSD
        : pair.isStable
          ? PAIR_TYPES.STABLE
          : pair.type === PAIR_TYPES.INTEGRAL
            ? PAIR_TYPES.INTEGRAL
            : PAIR_TYPES.VOLATILE,
      symbol: `${symbol0}/${symbol1}`,
      manager: pair.manager,
      variant: pair.variant,
      points: pair.points ? pair.points : points ? points.points : [],
      hasPoints: points ? points.points.length > 0 : false,
      token0,
      token1,
      apr,
      lowApr,
      highApr,
      maxMultiplier,
      subpools: matchingPools,
    }
  })
}
