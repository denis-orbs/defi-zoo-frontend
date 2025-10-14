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
