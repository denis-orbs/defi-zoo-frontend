import { Address } from 'viem'

import { Asset } from '@/state/assets/types'

// Format pool address for display
export const formatIntegralPoolAddress = (address: Address): string => `${address.slice(0, 6)}...${address.slice(-4)}`

// Convert APR to APY
export const calculatePoolAPY = (apr: number): number =>
  // Convert APR to APY using compound interest formula
  // APY = (1 + APR/n)^n - 1, where n is number of compounds per year
  // For continuous compounding: APY = e^APR - 1
  (Math.exp(apr / 100) - 1) * 100

// Get token logo URI from assets
export const getTokenLogoURI = (tokenAddress: Address, assets: Asset[]): string => {
  const asset = assets.find(a => a.address.toLowerCase() === tokenAddress.toLowerCase())
  return asset?.logoURI || '/images/unknown-token.png'
}

// Enrich token with logoURI from assets
export const enrichTokenWithLogo = (token: any, assets: Asset[]): any => ({
  ...token,
  logoURI: getTokenLogoURI(token.address || token.id, assets),
})

// Return a Unix timestamp in seconds for now + secondsFromNow
export const getDeadlineTs = (secondsFromNow: number): number => Math.floor(Date.now() / 1000) + secondsFromNow
