import { Address } from 'viem'

import { PAIR_TYPES } from '@/constant'
import { Asset } from '@/state/assets'
import { Pool } from '@/state/pools'

// Base pair data from API
export interface BasePair {
  address: Address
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
  manager?: string
  variant?: string
  type?: string
  points?: Array<{
    name: string
    logoUrl: string
    infoUrl: string
  }>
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
  subpools: Pool[]
  manager?: string
  variant?: string
  points?: Array<{
    name: string
    logoUrl: string
    infoUrl: string
  }>
}
