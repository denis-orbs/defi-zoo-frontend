import { ExtraReward } from '@/state/pools'

export function mergeRewards(extraRewards?: ExtraReward[]) {
  if (!extraRewards) return []
  return extraRewards
    .filter(r => r.amount && r.amount > 0)
    .reduce((acc, reward) => {
      const existing = acc.find(r => r.tokenAddress === reward.tokenAddress)
      if (existing) {
        existing.amount += reward.amount
        existing.amountUsd += reward.amountUsd
      } else {
        acc.push({ ...reward })
      }
      return acc
    }, [] as ExtraReward[])
}
