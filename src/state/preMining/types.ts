import { BigNumber } from 'bignumber.js'
import { Address } from 'viem'

import { Asset } from '@/state/assets'
import { Pool, PoolAccount } from '@/state/pools/types'

// Contract response type for poolInfo
export interface PreMiningPoolInfo {
  stakeToken: Address
  allocPoint: bigint
  totalStaked: bigint
  lastRewardTime: bigint
  accRewardPerShare: bigint
  depositFeeBP: number
}

export interface PreMiningPoolAccount extends Partial<PoolAccount> {
  stakedBalance: BigNumber
  earnings: BigNumber
  stakedUsd: BigNumber
}

// Final enriched pool type
export interface PreMiningPool
  extends Omit<Pool, 'gauge' | 'totalStaked' | 'account'>,
    Omit<PreMiningPoolInfo, 'totalStaked'> {
  pid: number // Index in the pre-mining contract
  rewardsPerSecond: BigNumber
  rewardToken: Asset
  startTime: number
  endTime: number
  harvestEnabled: boolean
  totalStaked: BigNumber
  totalAllocPoint: BigNumber
  account?: PreMiningPoolAccount
}
