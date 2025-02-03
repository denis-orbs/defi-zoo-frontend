import BigNumber from 'bignumber.js'
import { Address } from 'viem'

// Address can be string for native assets eth, bnb, matic etc
export interface Asset {
  address: Address
  chainId: number
  createdAt?: string
  decimals: number
  logoURI: string
  name: string
  price?: number
  symbol: string
  updatedAt?: string
  balance?: BigNumber
  formattedBalance?: string
  isNative?: boolean
}

export interface Token extends Pick<Asset, 'address' | 'symbol' | 'decimals'> {
  balance?: BigNumber
  name?: string
  logoURI?: string
}

export interface TokenAllowance {
  tokenAddress: Address
  spender: Address
  amount: string
  enabled?: boolean
}
