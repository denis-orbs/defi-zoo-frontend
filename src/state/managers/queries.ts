import BigNumber from 'bignumber.js'

import { serviceUrls } from '@/config'
import { BIG_ZERO } from '@/constant'
import { Pool } from '@/state/pools'

import { AutoVoter, Manager } from './types'

export async function fetchManagers({ chainId, gauges }: { chainId: number; gauges: Pool[] }): Promise<Manager[]> {
  const response = await fetch(`${serviceUrls[chainId].backend}/tracking/managers`)
  if (!response.ok) {
    throw new Error('Failed to fetch managers, Network response was not ok')
  }
  const managers = await response.json()
  const enrichedManagers = managers?.managers.map((manager: Manager) => {
    let apr = BIG_ZERO
    let allBribeUsd = BIG_ZERO
    if (manager.votes?.length > 0) {
      gauges.forEach(ele => {
        const found = manager.votes.find(vote => ele.address.toLowerCase() === vote.address.toLowerCase())
        if (found) {
          const totalWeight = ele.gauge.weight
          const weight = new BigNumber(found.weight)
          const voterShare = totalWeight.gt(0) ? weight.times(1e12).div(totalWeight) : BIG_ZERO
          const bribesUsd = ele.gauge?.bribeUsd || BIG_ZERO
          const votedBribesUsd = bribesUsd.times(voterShare).div(1e12)

          const weightPercent = Number(found.weightPercent)
          apr = new BigNumber(ele.gauge.voteApr * weightPercent).div(100).plus(apr)
          allBribeUsd = allBribeUsd.plus(votedBribesUsd)
        }
      })
    }
    return {
      ...manager,
      voteApr: apr,
      allBribeUsd,
    }
  })
  const sortedManagers = enrichedManagers.sort((a: Manager, b: Manager) => Number(b.epochVotes) - Number(a.epochVotes))
  return sortedManagers
}

export async function fetchAutoVoters({ chainId, gauges }: { chainId: number; gauges: Pool[] }): Promise<Manager[]> {
  const response = await fetch(`${serviceUrls[chainId].backend}/tracking/managers`)
  if (!response.ok) {
    throw new Error('Failed to fetch autoVoters, Network response was not ok')
  }
  const managers = await response.json()
  const enrichedAutoVoters = managers?.autoVoters.map((autoVoter: AutoVoter) => {
    let apr = BIG_ZERO
    let pool: Pool
    if (autoVoter.votes?.length > 0) {
      gauges.forEach(ele => {
        const found = autoVoter.votes.find(vote => ele.address.toLowerCase() === vote.address.toLowerCase())
        if (found) {
          const weightPercent = Number(found.weightPercent)
          apr = new BigNumber(ele.gauge.voteApr * weightPercent).div(100).plus(apr)
          pool = ele
        }
      })
    }
    return {
      ...autoVoter,
      voteApr: apr,
      pool,
    }
  })
  const sortedAutoVoters = enrichedAutoVoters.sort(
    (a: AutoVoter, b: AutoVoter) => Number(b.votingPower) - Number(a.votingPower),
  )
  return sortedAutoVoters
}
