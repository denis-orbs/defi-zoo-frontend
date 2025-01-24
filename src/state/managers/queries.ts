import { serviceUrls } from '@/config'
import { Pool } from '@/state/pools'

import { Manager } from './types'

export async function fetchManagers({ chainId, gauges }: { chainId: number; gauges: Pool[] }): Promise<Manager[]> {
  const response = await fetch(`${serviceUrls[chainId].backend}/tracking/managers`)
  if (!response.ok) {
    throw new Error('Failed to fetch pools, Network response was not ok')
  }
  const managers = await response.json()
  const enrichedManagers = managers.map(manager => {
    let apr = 0
    if (manager.votes?.length > 0) {
      gauges.forEach(ele => {
        const found = manager.votes.find(vote => ele.address.toLowerCase() === vote.address.toLowerCase())
        if (found) {
          apr = ele.gauge.voteApr * found.weightPercent.div(100).plus(apr)
        }
      })
    }
    return {
      ...manager,
      voteApr: apr,
    }
  })
  const sortedManagers = enrichedManagers.sort((a: Manager, b: Manager) => Number(b.epochVotes) - Number(a.epochVotes))
  return sortedManagers
}
