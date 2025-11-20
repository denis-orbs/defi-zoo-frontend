export type SwapParams = {
  receipt: any
  trade: any
  toAssetPrice: number
  router: string
  chainId: number
  userAddress?: string
  contract?: string
}

export type RewardsParams = {
  walletAddress: string
  amountUSD?: string | number
  optionAmount?: string | number
  pool?: string
  rebase?: boolean
  feesAndBribes?: boolean
  harvest?: boolean
  harvestAll?: boolean
}

export type LiquidityParams = {
  walletAddress: string
  amount?: string | number
  amount0?: string | number
  amount1?: string | number
  currency: string
  pool: string
  contractAddress: string
  amountUSD: string | number
  alm: string
  strategy?: string
  add?: boolean
  remove?: boolean
  unstake?: boolean
  preMining?: boolean
}

export type LockParams = {
  walletAddress: string
  amount?: string | number
  veNFTid?: string
  delegatee?: string
  delegateToManager?: boolean
  unlockDate?: string
  maxLocked?: boolean
  delegate?: boolean
}

export type OptionParams = {
  walletAddress: string
  fromAmount: string
  toAmount: string
  amountUSD: string | number
  optionToProjectToken?: boolean
  optionToVeNFT?: boolean
  veNFTid?: string
}

export type VoteParams = {
  walletAddress: string
  gauges: string[]
  epoch: number
  totalVotingPower: string
}

export type TrackErrorParams = {
  walletAddress: string
  eventName: string
  eventType: string
}

export type IdoParams = {
  walletAddress: string
  amountUSD?: string | number
  amount?: string | number
  currency?: string
  contractAddress?: string
  commit?: boolean
  withdraw?: boolean
  withBonus?: boolean
  isWhitelisted?: boolean
}

export type WalletConnectionParams = {
  walletAddress: string
}

export type ClaimOptionTokenParams = {
  walletAddress: string
  amount: string | number
  bonus: boolean
}

export type AirdropParams = {
  walletAddress: string
  amount: string | number
  currency: string
}

export type CollectIntegralFeesParams = {
  walletAddress: string
  amount0: string | number
  amount1: string | number
  poolId: string
  contractAddress: string
  amountUSD: string | number
}

export type PerpsParams = {
  walletAddress: string
}
