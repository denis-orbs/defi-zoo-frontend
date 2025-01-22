import { BigNumber } from 'bignumber.js'

import { PAIR_TYPES } from '@/constant'
import { Asset } from '@/state/assets'

// Base vault data from API/contract calls
export interface BaseVault {
  address: string
  symbol: string
  gaugeAddress: string
  algebraAddress: string
  token0Address: string
  token1Address: string
  rewardAddress: string
  allowed0: Asset
  allowed1: Asset
  totalSupply: BigNumber
  reserve0: BigNumber
  reserve1: BigNumber
  rewardRate0: BigNumber
  rewardRate1: BigNumber
  rewardRate2: BigNumber
  gaugeSupply: BigNumber
}

// User-specific vault data
export interface UserVaultData {
  address: string
  walletBalance: BigNumber
  gaugeBalance: BigNumber
  totalLp: BigNumber
  earned0: BigNumber
  earned1: BigNumber
  earned2: BigNumber
  staked0?: BigNumber
  staked1?: BigNumber
  stakedUsd?: BigNumber
  earnedUsd?: BigNumber
  total0?: BigNumber
  total1?: BigNumber
  totalUsd?: BigNumber
}

// Fully enriched vault data
export interface Vault extends Omit<BaseVault, 'token0Address' | 'token1Address' | 'rewardAddress'> {
  type: (typeof PAIR_TYPES)[keyof typeof PAIR_TYPES]
  title: string
  lpPrice: BigNumber
  token0: Asset & {
    reserve: BigNumber
    allowed: Asset
  }
  token1: Asset & {
    reserve: BigNumber
    allowed: Asset
  }
  reward: Asset
  allowed: Asset
  gauge: {
    address: string
    tvl: BigNumber
    apr: number
    apr_list: Array<{
      symbol: string
      apr: BigNumber
    }>
    pooled0: BigNumber
    pooled1: BigNumber
  }
  account?: UserVaultData
}
