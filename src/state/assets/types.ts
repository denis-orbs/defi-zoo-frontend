import BigNumber from 'bignumber.js'
import { Address } from 'viem'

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
