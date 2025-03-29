import { PreMiningPool } from '@/state/preMining'

export function calculateApr(pool: PreMiningPool, protocolTokenPrice: number) {
  if (!pool || !protocolTokenPrice) return '0'

  const SECONDS_PER_YEAR = 365 * 24 * 60 * 60

  const rewardsPerSecond = pool.rewardsPerSecond?.dividedBy(1e18).toNumber() || 0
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
