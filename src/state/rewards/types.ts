import BigNumber from 'bignumber.js'
import { Address } from 'viem'

import { Pool } from '@/state/pools'

export interface RewardResponse {
  id: bigint
  amount: bigint
  decimals: number
  pair: Address
  token: Address
  fee: Address
  bribe: Address
  symbol: string
}

export interface Reward {
  address: Address
  amount: BigNumber
  decimals: number
  symbol?: string
  isFee?: boolean
}

export interface PoolWithRewards extends Pool {
  rewards: Reward[]
  isFeeExist: boolean
  isBribeExist: boolean
  totalUsd: BigNumber
  votes: {
    weight: BigNumber
    weightPercent: BigNumber
  }
}

// Define a type for pools that need epoch catchup
export interface CatchupGauge extends PoolWithRewards {
  type: 'bribe' | 'fee'
  epochsPassed: number
  typeNote?: string
}

// Define a type for the return value
export type EpochCatchupResult = {
  needsCatchup: boolean
  nftIsOld: boolean
  affectedGauges: CatchupGauge[]
}

// Merkl interfaces
export interface ChainReward {
  id: number
  name: string
  icon: string
  liveCampaigns: number
  endOfDisputePeriod: number
  Explorer: {
    id: string
    type: string
    url: string
    chainId: number
  }[]
}
export interface ChainRewardsResponse {
  chain: ChainReward
  rewards: {
    root: string
    recipient: string
    amount: string
    claimed: string
    pending: string
    proofs: string[]
    token: {
      address: string
      chainId: number
      symbol: string
      decimals: number
      price: number
    }
    breakdowns: {
      reason: string
      amount: string
      claimed: string
      pending: string
      campaignId: string
      subCampaignId?: string
    }[]
  }[]
}

export interface BreakdownApr {
  identifier: string
  type: string
  value: number
  timestamp: string
}

export interface AprRecord {
  cumulated: number
  timestamp: string
  breakdowns: BreakdownApr[]
}
export interface MerklCampaign {
  chainId: number
  type: string
  identifier: string
  name: string
  description: string
  howToSteps: string[]
  status: string
  action: string
  tvl: number
  apr: number
  maxApr: number | null
  dailyRewards: number
  tags: string[]
  liveCampaigns: number
  id: string
  depositUrl: string
  explorerAddress: string
  lastCampaignCreatedAt: number
  chain: ChainReward
  aprRecord: AprRecord
}

export interface UserRewardsMerkl {
  token: {
    address: string
    chainId: number
    symbol: string
    decimals: number
    price: number
  }
  breakdowns: {
    amount: string
    claimed: string
    pending: string
    campaignId: string
  }[]
  proofs: string[]
}

export interface MerklRewards {
  userRewards: UserRewardsMerkl[]
  totalUsd: number
  chainRewards: ChainRewardsResponse[]
}
