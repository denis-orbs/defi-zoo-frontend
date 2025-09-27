/* eslint-disable import/no-cycle */
import { Currency, CurrencyAmount, Pool as CustomPool, Position } from '@cryptoalgebra/custom-pools-sdk'
import { Address } from 'viem'

import type { Pool } from '@/state/pools/types'

// Branded types for type safety
export type IntegralBrand = { readonly _brand: 'integral' }
export type IntegralPositionBrand = { readonly _integral: true }

// Token type for Integral
export interface IntegralToken {
  id: Address
  address: Address
  symbol: string
  name: string
  decimals: number
  logoURI?: string
  derivedMatic?: string
  volume?: string
  volumeUSD?: string
  feesUSD?: string
  untrackedVolumeUSD?: string
  totalValueLocked?: string
  totalValueLockedUSD?: string
  totalValueLockedUSDUntracked?: string
  txCount?: string
  poolCount?: string
  whitelistPools?: Address[]
}

// Base pool interface
export interface IntegralPoolBase {
  id: Address
  token0: IntegralToken
  token1: IntegralToken
  fee: number
  tickSpacing: number
  liquidity: string
  sqrtPrice: string
  tick: number
  token0Price: string
  token1Price: string
  totalValueLockedToken0: string
  totalValueLockedToken1: string
  totalValueLockedUSD: string
  totalValueLockedMatic: string
  volumeToken0: string
  volumeToken1: string
  volumeUSD: string
  feesUSD: string
  untrackedFeesUSD: string
  untrackedVolumeUSD: string
  txCount: string
  collectedFeesToken0: string
  collectedFeesToken1: string
  collectedFeesUSD: string
  createdAtTimestamp: string
  createdAtBlockNumber: string
  liquidityProviderCount: string
  deployer?: Address
  uncheckedPosition?: Position
}

// Branded pool type
export type IntegralPool = IntegralPoolBase & IntegralBrand

// Pool day data for charts and analytics
export interface IntegralPoolDayData {
  id: string
  date: number
  pool: Address
  liquidity: string
  sqrtPrice: string
  token0Price: string
  token1Price: string
  tick: number
  feeGrowthGlobal0X128: string
  feeGrowthGlobal1X128: string
  totalValueLockedUSD: string
  volumeToken0: string
  volumeToken1: string
  volumeUSD: string
  feesUSD: string
  txCount: string
  open: string
  high: string
  low: string
  close: string
}

// Position interface
export interface IntegralPositionBase {
  tokenId: number
  owner: Address
  pool: Address
  token0: Address
  token1: Address
  tickLower: number
  tickUpper: number
  liquidity: string
  feeGrowthInside0LastX128: string
  feeGrowthInside1LastX128: string
  tokensOwed0: string
  tokensOwed1: string
  depositedToken0: string
  depositedToken1: string
  withdrawnToken0: string
  withdrawnToken1: string
  collectedFeesToken0: string
  collectedFeesToken1: string
  transaction?: {
    id: string
    timestamp: string
    blockNumber: string
  }
  collectedFeesUSDToken0?: string
  collectedFeesUSDToken1?: string
}

// Branded position type
export type IntegralPosition = IntegralPositionBase & IntegralPositionBrand

export interface FeePosition {
  tokenId: number
  feesUSD: number[]
  feesRaw: CurrencyAmount<Currency>[]
}
// Formatted position for display
export interface FormattedIntegralPosition {
  id: string
  owner: Address
  pool: Pool
  token0Amount: string
  token1Amount: string
  liquidityUSD: number
  feesUSD: number
  apr: number
  inRange: boolean
  tickLower: number
  tickUpper: number
  liquidity: string
  position: IntegralPosition
  uncheckedPosition: Position
  calculatedFees?: any
  integralPool: CustomPool
  subgraphPool: IntegralPool
  fees?: FeePosition
}

// APR data from external API
export interface IntegralPoolAPR {
  poolId: Address
  maxApr: number
  avgApr: number
  farmApr?: number
}

// Farming data
export interface IntegralFarming {
  id: string
  pool: Address
  rewardToken: Address
  bonusRewardToken: Address
  rewardRate: string
  bonusRewardRate: string
  startTime: string
  endTime: string
  nonce: string
}

// User farming deposit
export interface IntegralDeposit {
  id: string
  owner: Address
  pool: Address
  eternalFarming?: string
  liquidity: string
  enteredInFarming: string
  tokensLocked: string
}

// Pool list item for table display
export interface IntegralPoolListItem {
  id: Address
  pair: {
    token0: IntegralToken
    token1: IntegralToken
  }
  fee: number
  tvlUSD: number
  volume24USD: number
  fees24USD: number
  poolMaxApr: number
  poolAvgApr: number
  avgApr: number
  farmApr?: number
  isMyPool: boolean
  hasActiveFarming: boolean
  deployer?: string
  positions?: any[]
}

// Query result types
export interface IntegralPoolsListResult {
  pools: IntegralPool[]
  loading: boolean
  error?: Error
}

export interface IntegralPositionsResult {
  positions: IntegralPosition[]
  loading: boolean
  error?: Error
  refetch: () => void
}

// Utility type guards
export function isIntegralPool(pool: any): pool is IntegralPool {
  return pool && typeof pool === 'object' && '_brand' in pool && pool._brand === 'integral'
}

export function isIntegralPosition(position: any): position is IntegralPosition {
  return position && typeof position === 'object' && '_integral' in position && position._integral === true
}

// Brand a regular pool as IntegralPool
export function brandPool(pool: IntegralPoolBase): IntegralPool {
  return {
    ...pool,
    _brand: 'integral' as const,
  }
}

// Brand a regular position as IntegralPosition
export function brandPosition(position: IntegralPositionBase): IntegralPosition {
  return {
    ...position,
    _integral: true as const,
  }
}
