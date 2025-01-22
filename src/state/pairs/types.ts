import { PAIR_TYPES } from '@/constant'
import { Asset } from '@/state/assets'
import { Gauge, PoolAccount } from '@/state/pools'

// Base pair data from API
export interface BasePair {
  address: string
  isFusion: boolean
  fee: number
  tvlUSD: number
  dayFees: number
  weekFees: number
  dayVolume: number
  weekVolume: number
  reserve0: number
  reserve1: number
  token0: Asset
  token0Derived: string
  token1: Asset
  token1Derived: string
  isStable: boolean
  isHotPool: boolean
  isNewListing: boolean
}

// Extended pair data with enriched information
export interface Pair extends BasePair {
  type: (typeof PAIR_TYPES)[keyof typeof PAIR_TYPES]
  symbol: string
  token0: Asset
  token1: Asset
  apr: string
  lowApr: number
  highApr: number
  subpools: Array<{
    address: string
    type: string
    title: string
    tvlUSD: number
    reserve0: number
    reserve1: number
    tvl: number
    gauge?: Gauge
    token0: Asset
    token1: Asset
    account?: PoolAccount
  }>
}
