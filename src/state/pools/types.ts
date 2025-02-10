import { BigNumber } from 'bignumber.js'
import { Address } from 'viem'

import { Asset } from '@/state/assets'

export interface Token extends Asset {
  reserve: number
}

export interface Bribe {
  address: string
  decimals: number
  amount: string
  symbol: string
}

export interface Bribes {
  bribe: Bribe[] | null
  fee: Bribe[] | null
}

export interface Gauge {
  apr: number
  minApr: number
  projectedApr: number
  voteApr: number
  totalSupply: number
  address: Address
  fee: Address
  bribe: Address
  weight: BigNumber
  bribes: Bribes | null
  isAlive: boolean
  rewardPerSecond: number
  tvl?: BigNumber
  bribeUsd?: BigNumber
  perRewards?: BigNumber
  weightPercent?: number
  pooled0?: BigNumber
  pooled1?: BigNumber
}

export interface ExtraReward {
  isFinished: boolean
  tokenAddress: string
  rewardPrice: number
  rewardPerSecondUsd: string
  rewardPerSecond: string
  apr: number
}

export interface PoolAccount {
  earnedUsd: BigNumber
  gaugeBalance: BigNumber
  gaugeEarned: BigNumber
  lpBalance: BigNumber
  staked0: BigNumber
  staked1: BigNumber
  stakedUsd: BigNumber
  token0claimable: BigNumber
  token1claimable: BigNumber
  total0: BigNumber
  total1: BigNumber
  totalLp: BigNumber
  totalUsd: BigNumber
  walletBalance?: BigNumber
}

export interface Pool {
  extraRewards: ExtraReward[]
  address: Address
  chainId: number
  symbol: string
  totalSupply: number
  lpPrice: number
  isFusion: boolean
  isGamma: boolean
  type: string
  title: string
  gauge: Gauge
  token0: Token
  token1: Token
  volume: number
  fee: number
  pairAddress: Address
  tvl?: BigNumber
  account?: PoolAccount
  // For ichi one sided pools (vault)
  depositToken?: string
  allowed0?: boolean
  allowed1?: boolean
}
