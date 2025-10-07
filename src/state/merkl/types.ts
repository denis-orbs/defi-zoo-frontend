export interface ChainReward {
  id: number
  name: string
  icon: string
  liveCampaigns: number
  endOfDisputePeriod: number
  Explorer: {
    id: string
    type: string
    url: string
    chainId: number
  }[]
}
export interface ChainRewardsResponse {
  chain: ChainReward
  rewards: {
    root: string
    recipient: string
    amount: string
    claimed: string
    pending: string
    proofs: string[]
    token: {
      address: string
      chainId: number
      symbol: string
      decimals: number
      price: number
    }
    breakdowns: {
      reason: string
      amount: string
      claimed: string
      pending: string
      campaignId: string
      subCampaignId?: string
    }[]
  }[]
}

export interface BreakdownApr {
  identifier: string
  type: string
  value: number
  timestamp: string
}

export interface AprRecord {
  cumulated: number
  timestamp: string
  breakdowns: BreakdownApr[]
}
export interface MerklCampaign {
  chainId: number
  type: string
  identifier: string
  name: string
  description: string
  howToSteps: string[]
  status: string
  action: string
  tvl: number
  apr: number
  maxApr: number | null
  dailyRewards: number
  tags: string[]
  liveCampaigns: number
  id: string
  depositUrl: string
  explorerAddress: string
  lastCampaignCreatedAt: number
  chain: ChainReward
  aprRecord: AprRecord
}

export interface UserRewardsMerkl {
  token: {
    address: string
    chainId: number
    symbol: string
    decimals: number
    price: number
  }
  breakdowns: {
    reason?: string
    amount: string
    claimed: string
    pending: string
    campaignId: string
  }[]
  proofs: string[]
  amount?: string
}

export interface MerklRewards {
  userRewards: UserRewardsMerkl[]
  totalUsd: number
  chainRewards: ChainRewardsResponse[]
  filteredResults: {
    campaignId: string
    identifiers: string[]
    amount: number
    token: {
      address: string
      chainId: number
      symbol: string
      decimals: number
      price: number
    }
  }[]
}
