import { BigNumber } from 'bignumber.js'
import { Address } from 'viem'

import { Asset } from '@/state/assets'

export interface PointData {
  name: string
  logoUrl: string
  infoUrl: string
  multiplier: number
}

export enum Manager {
  ALL = 'All',
  ICHI = 'Ichi',
  CLIP = 'Clip Finance',
  CLASSIC = 'Classic',
  DEFIEDGE = 'Defiedge',
  GAMMA = 'Gamma',
  STEER = 'Steer',
}

export enum PoolVariant {
  UNIV4 = 'uniV4',
  UNIV3 = 'uniV3',
  ALGEBRAV3 = 'algebraV3',
  CLASSIC = 'classic',
}

export interface Token extends Asset {
  reserve: number
}

export interface Bribe {
  address: string
  decimals: number
  amount: string
  symbol: string
  logoURI: string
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
  symbol: string
  logoURI: string
  type?: string
  campaignId?: string
  amount?: number
  amountUsd?: number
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
  extraRewards?: {
    amount: BigNumber
    formattedAmount: string
    address: Address
    symbol: string
    amountInUsd: BigNumber
    logoURI: string
  }[]
  tokenId?: string
  pointsReward?: {
    amount: BigNumber
    formattedAmount: string
    symbol: string
    logoURI?: string
  }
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
  manager: Manager
  v4PoolId?: string
  variant?: PoolVariant
  points?: PointData[]
  // For ichi one sided pools (vault)
  depositToken?: string
  variantName?: string
  allowed0?: boolean
  allowed1?: boolean
  promoted?: boolean
  // For integral pools
  highApr?: number
  lowApr?: number
  apr?: number
  positions?: PoolAccount[]
  maxMultiplier?: number
}

// Response from pairAPI
export type PairInfo = {
  pair_address: string
  symbol: string
  name: string
  decimals: bigint
  stable: boolean
  total_supply: bigint
  token0: string
  token0_symbol: string
  token0_decimals: bigint
  reserve0: bigint
  claimable0: bigint
  token1: string
  token1_symbol: string
  token1_decimals: bigint
  reserve1: bigint
  claimable1: bigint
  gauge: string
  gauge_total_supply: bigint
  fee: string
  bribe: string
  emissions: bigint
  emissions_token: string
  emissions_token_decimals: bigint
  account_lp_balance: bigint
  account_token0_balance: bigint
  account_token1_balance: bigint
  account_gauge_balance: bigint
  account_locked_gauge_balance: bigint
  account_lock_end: bigint
  account_gauge_earned: bigint
}

export type ExtraRewardTokensByGauge = Record<Address, Address[]>
