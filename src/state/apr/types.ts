import { JSX } from 'react'

import { PointData } from '@/state/pools/types'

export interface ExtraReward {
  isFinished: boolean
  tokenAddress: string
  rewardPrice: number
  rewardPerSecondUsd: string
  rewardPerSecond: string
  apr: number
  symbol: string
  logoURI: string
  amount?: number
  amountUsd?: number
}

export interface SubPool {
  address: string
  title: string
  type: string
  gauge: {
    apr: number
    rewardPerSecond: number
  }
  extraRewards?: ExtraReward[]
  points?: PointData[]
  // For integral pools
  highApr?: number
  lowApr?: number
  apr?: number
}

export interface AprDisplayProps {
  apr: number | string
  withTooltip?: boolean
  tooltip?: JSX.Element
  boosted?: boolean
  poolAddress?: string
  small?: boolean
  minimal?: boolean
  isPool?: boolean
  subPools?: SubPool[]
  extraRewards?: ExtraReward[]
  points?: PointData[]
  noClick?: boolean
  className?: string
}
