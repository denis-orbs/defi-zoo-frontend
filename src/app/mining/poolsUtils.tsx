import BigNumber from 'bignumber.js'

import { PreMiningPool } from '@/state/preMining'

export function calculateApr(pool: PreMiningPool, protocolTokenPrice: number) {
  if (!pool || !protocolTokenPrice) return '0'

  const SECONDS_PER_YEAR = 365 * 24 * 60 * 60

  // Calculate pool's share of rewards based on allocation points
  const poolShare = pool.allocPoint
    ? new BigNumber(pool.allocPoint.toString()).dividedBy(pool.totalAllocPoint || 1)
    : new BigNumber(0)

  // Calculate this pool's rewards per second
  const poolRewardsPerSecond = pool?.rewardsPerSecond?.multipliedBy(poolShare).dividedBy(1e18) || new BigNumber(0)
  const rewardsPerSecond = poolRewardsPerSecond.toNumber()

  const rewardsPerYear = rewardsPerSecond * SECONDS_PER_YEAR
  const rewardsPerYearUsd = rewardsPerYear * (protocolTokenPrice || 0)

  // Get total staked in USD
  const totalStakedUsd = pool.totalStaked
    ? pool.totalStaked
        .dividedBy(1e18)
        .times(pool.lpPrice || 0)
        .toNumber()
    : 0

  if (totalStakedUsd === 0) return '∞'

  const apr = (rewardsPerYearUsd / totalStakedUsd) * 100
  return isNaN(apr) ? '0' : apr.toFixed(2)
}
