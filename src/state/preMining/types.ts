import { BigNumber } from 'bignumber.js'
import { Address } from 'viem'

import { Pool } from '@/state/pools/types'

// Contract response type for poolInfo
export interface PreMiningPoolInfo {
  stakeToken: Address
  allocPoint: bigint
  totalStaked: bigint
  lastRewardTime: bigint
  accRewardPerShare: bigint
  depositFeeBP: number
}

// Final enriched pool type
export interface PreMiningPool extends Omit<Pool, 'gauge' | 'totalStaked'>, Omit<PreMiningPoolInfo, 'totalStaked'> {
  pid: number // Index in the pre-mining contract
  rewardsPerSecond: BigNumber
  startTime: number
  endTime: number
  harvestEnabled: boolean
  totalStaked: BigNumber
}
