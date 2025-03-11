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
