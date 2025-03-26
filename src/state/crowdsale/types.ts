import { BigNumber } from 'bignumber.js'
import { Address } from 'viem'

import { Asset } from '@/state/assets/types'

// Base information about the crowdsale
export interface CrowdsaleBaseInfo {
  token: Address
  startTime: number
  endTime: number
  usePointList: boolean
}

// Price information for the crowdsale
export interface CrowdsalePrice {
  rate: BigNumber
  goal: BigNumber
}

// Status information for the crowdsale
export interface CrowdsaleStatus {
  commitmentsTotal: BigNumber
  finalized: boolean
  usePointList: boolean
  withdrawalsEnabled: boolean
}

// User-specific information for the crowdsale
export interface CrowdsaleUserInfo {
  commitment: string
  claimed: string
  isWhitelisted: boolean
  points: string
  tokenAmount: string
  totalPoints: string
  allocationAmount: string // Total amount user can commit (formatted points)
  allocationRemaining: string // Remaining allocation (total - committed)
}

// Complete crowdsale information
export interface Crowdsale {
  address: Address
  token: Address
  offeringToken?: Asset
  paymentToken?: Asset
  paymentCurrency: Address
  pointList: Address
  veToken: Address
  wallet: Address

  // Time and status
  startTime: number
  endTime: number
  isOpen: boolean
  finalized: boolean
  auctionEnded: boolean
  auctionSuccessful: boolean

  // Price and amounts as strings
  rate: string
  goal: string
  totalTokens: string
  commitmentsTotal: string

  // Whitelist settings
  usePointList: boolean
  withdrawalsEnabled: boolean

  // User-specific data (optional)
  account?: CrowdsaleUserInfo
}
