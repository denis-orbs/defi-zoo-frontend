export function calculateApr(pool, protocolTokenPrice) {
  if (!pool || !protocolTokenPrice) return '0'

  // Get seconds per year
  const SECONDS_PER_YEAR = 365 * 24 * 60 * 60

  // Calculate rewards per second in protocol tokens
  console.log('pool.rewardsPerSecond', pool.rewardsPerSecond.toString())
  const rewardsPerSecond = pool.rewardsPerSecond?.dividedBy(1e18).toNumber() || 0
  console.log('rewardsPerSecond', rewardsPerSecond)
  const rewardsPerYear = rewardsPerSecond * SECONDS_PER_YEAR

  // Calculate rewards per year in USD
  const rewardsPerYearUsd = rewardsPerYear * (protocolTokenPrice || 0)

  // Get total staked in USD
  const totalStakedUsd = pool.totalStaked
    ? pool.totalStaked
        .dividedBy(1e18)
        .times(pool.lpPrice || 0)
        .toNumber()
    : 0

  // Calculate APR
  if (totalStakedUsd === 0) return '∞'

  const apr = (rewardsPerYearUsd / totalStakedUsd) * 100

  // Return formatted APR with 2 decimal places, ensuring it's not NaN
  return isNaN(apr) ? '0' : Math.min(apr, 10000).toFixed(2)
}
