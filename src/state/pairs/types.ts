export interface Pair {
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
  token0: string
  token0Derived: string
  token1: string
  token1Derived: string
  isStable: boolean
  isHotPool: boolean
  isNewListing: boolean
}
