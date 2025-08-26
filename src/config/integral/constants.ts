import { tac } from 'viem/chains'

// Chain IDs
export const INTEGRAL_SUPPORTED_CHAINS = [tac.id] as const
export type IntegralSupportedChainId = (typeof INTEGRAL_SUPPORTED_CHAINS)[number]

// Pool configuration
export const INITIAL_POOL_FEE = 500 // 0.05%
export const FEE_AMOUNT_LOW = 100 // 0.01%
export const FEE_AMOUNT_MEDIUM = 500 // 0.05%
export const FEE_AMOUNT_HIGH = 3000 // 0.3%
export const FEE_AMOUNT_HIGHEST = 10000 // 1%

// Tick spacing for different fee tiers
export const TICK_SPACING: Record<number, number> = {
  [FEE_AMOUNT_LOW]: 1,
  [FEE_AMOUNT_MEDIUM]: 10,
  [FEE_AMOUNT_HIGH]: 60,
  [FEE_AMOUNT_HIGHEST]: 200,
}

// Price impact thresholds
export const ALLOWED_PRICE_IMPACT_LOW = 100 // 1%
export const ALLOWED_PRICE_IMPACT_MEDIUM = 300 // 3%
export const ALLOWED_PRICE_IMPACT_HIGH = 500 // 5%
export const PRICE_IMPACT_WITHOUT_FEE_CONFIRM_MIN = 1000 // 10%

// Default settings
export const DEFAULT_DEADLINE_FROM_NOW = 60 * 30 // 30 minutes
export const L2_DEADLINE_FROM_NOW = 60 * 5 // 5 minutes

// Algebra Factory creation block (for event filtering)
export const ALGEBRA_FACTORY_CREATION_BLOCK: Record<number, bigint> = {
  [tac.id]: 32610688n,
}

// API endpoints
export const INTEGRAL_API_ENDPOINTS = {
  APR: {
    POOLS_MAX: 'https://api.algebra.finance/api/APR/pools/max?network=clamm-base',
    POOLS_AVG: 'https://api.algebra.finance/api/APR/pools/?network=clamm-base',
    ETERNAL_FARMINGS: 'https://api.algebra.finance/api/APR/eternalFarmings/?network=clamm-base',
  },
}

// Slippage settings
export const DEFAULT_SLIPPAGE_TOLERANCE = 50 // 0.5%
export const MAX_SLIPPAGE_TOLERANCE = 5000 // 50%

// Liquidity settings
export const MIN_LIQUIDITY = 1000n
export const LIQUIDITY_PRECISION = 18

// Position NFT metadata
export const POSITION_NFT_BASE_URI = 'https://nft.algebra.finance/'

// Cache durations (in seconds)
export const CACHE_DURATION = {
  POOLS_LIST: 60, // 1 minute
  POOL_DETAIL: 30, // 30 seconds
  USER_POSITIONS: 30, // 30 seconds
  APR_DATA: 300, // 5 minutes
}

// Pagination
export const DEFAULT_PAGE_SIZE = 20
export const MAX_PAGE_SIZE = 100

// Pool sorting options
export const POOL_SORT_OPTIONS = [
  { value: 'tvlUSD', label: 'TVL' },
  { value: 'volume24USD', label: 'Volume 24H' },
  { value: 'fees24USD', label: 'Fees 24H' },
  { value: 'avgApr', label: 'APR' },
] as const

// Position sorting options
export const POSITION_SORT_OPTIONS = [
  { value: 'liquidityUSD', label: 'Liquidity' },
  { value: 'feesUSD', label: 'Fees' },
  { value: 'apr', label: 'APR' },
] as const
