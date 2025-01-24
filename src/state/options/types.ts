import BigNumber from 'bignumber.js'
import { Address } from 'viem'

import { Asset } from '@/state/assets'

// Base options contract data
export interface OptionsData {
  // Core discount settings
  discount: BigNumber
  veDiscount: BigNumber
  discountPrice: BigNumber
  veDiscountPrice: BigNumber

  // LP discount settings
  minLPDiscount: BigNumber
  maxLPDiscount: BigNumber
  lockDurationForMinLpDiscount: BigNumber
  lockDurationForMaxLpDiscount: BigNumber
  slopeInterceptForLpDiscount: [BigNumber, BigNumber]

  // Contract addresses
  paymentToken: Address
  gaugeAddress: Address

  // LP exercise calculation
  getPaymentAmountToExerciseLp: BigNumber
}

// User-specific data
export interface OptionsUserData {
  // Token allowances for the options contract
  userAllowances: BigNumber

  // Array of token balances [paymentToken, optionsToken]
  userTokenBalances: BigNumber[]
}

// Combined type for useOptions hook
export interface Options extends OptionsData, OptionsUserData {}

// Exercise parameters for the hook
export interface ExerciseParams {
  principalToken: Asset
  amount: number
  optionAmount: number
}

// Error types
export type OptionsError = {
  code: string
  message: string
  details?: unknown
}
