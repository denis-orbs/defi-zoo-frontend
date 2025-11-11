import BigNumber from 'bignumber.js'

export interface FlashRedeemerEstimation {
  optionAmount: BigNumber
  optionAmountRaw: BigNumber
  paymentAmount: BigNumber
  paymentAmountRaw: BigNumber
  underlyingReceived: BigNumber
  underlyingReceivedRaw: BigNumber
  flashLoanFee: BigNumber
  flashLoanFeeRaw: BigNumber
  optionTokenDecimals: number
  paymentTokenDecimals?: number
  underlyingTokenDecimals: number
}

export interface FlashRedeemerMetadata {
  optionToken: `0x${string}`
  paymentToken: `0x${string}`
  underlyingToken: `0x${string}`
  flashPool: `0x${string}`
  swapPool: `0x${string}`
}

export interface FlashRedeemParams {
  optionAmount: string
  minUnderlyingOut?: string
}
