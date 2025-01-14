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
  weight: number
  bribes: Bribes | null
  isAlive: boolean
  rewardPerSecond: number
  tvl: number
}

export interface ExtraReward {
  isFinished: boolean
  tokenAddress: string
  rewardPrice: number
  rewardPerSecondUsd: string
  rewardPerSecond: string
  apr: number
}

export interface Pool {
  extraRewards: ExtraReward[]
  address: string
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
  pairAddress: string
}
