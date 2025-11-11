import { linea, polygon, tac, unichain, zircuit } from 'viem/chains'

import { Token } from '@/lib/sdk'
import { Asset } from '@/state/assets/types'

import { injective, injectiveEvmTestnet, plasma, SUPPORTED_CHAIN_IDS, SupportedChainIds } from './chains'
import { BLUECHIPS, PROTOCOL_TOKEN, STABLECOINS, WRAPPED_NATIVE } from './tokens'

export enum QuoteSource {
  FUSION = 'Fusion',
  V1 = 'V1',
  KYBER = 'KyberSwap',
  ODOS = 'Odos',
  OPENOCEAN = 'OpenOcean',
  LIQUIDITY_HUB = 'LiquidityHub',
  INTEGRAL_SMART_ROUTER = 'Integral SmartRouter',
  INTEGRAL = 'Integral',
  GLUEX = 'GlueX',
}

export const CHAIN_QUOTE_SOURCES: Record<SupportedChainIds, { source: QuoteSource; enabled: boolean }[]> = {
  [linea.id]: [
    { source: QuoteSource.ODOS, enabled: true },
    // { source: QuoteSource.OPENOCEAN, enabled: false }, Need to enable again
    { source: QuoteSource.KYBER, enabled: true },
    { source: QuoteSource.FUSION, enabled: true },
    { source: QuoteSource.V1, enabled: true },
    { source: QuoteSource.LIQUIDITY_HUB, enabled: false },
  ],
  [zircuit.id]: [
    { source: QuoteSource.FUSION, enabled: true },
    { source: QuoteSource.V1, enabled: true },
  ],
  [polygon.id]: [{ source: QuoteSource.KYBER, enabled: true }],
  [unichain.id]: [
    { source: QuoteSource.ODOS, enabled: true },
    { source: QuoteSource.KYBER, enabled: true },
  ],
  [injectiveEvmTestnet.id]: [{ source: QuoteSource.V1, enabled: true }],
  [injective.id]: [{ source: QuoteSource.V1, enabled: true }],
  [tac.id]: [
    // { source: QuoteSource.INTEGRAL, enabled: true },
    { source: QuoteSource.INTEGRAL, enabled: true },
    { source: QuoteSource.V1, enabled: true },
  ],
  [plasma.id]: [
    { source: QuoteSource.V1, enabled: true },
    { source: QuoteSource.KYBER, enabled: true },
    { source: QuoteSource.GLUEX, enabled: true },
  ],
}

// Simplified approach with Partial<Record>
export type AggregatorConfig = {
  KYBER?: {
    API: string
    NATIVE_ADDRESS: string
  }
  ODOS?: {
    API: string
    ASSEMBLE_API: string
    SOURCES: string[]
    REFERRAL_CODE: number
  }
  OPENOCEAN?: {
    API: string
    ENABLED_DEX_IDS: string
    CONNECTORS: string
    REFERRER: string
  }
  GLUEX?: {
    API: string
    CHAIN_ID_STRING: string
    API_KEY: string
    PARTNER_ID: string
    NATIVE_ADDRESS: string
  }
}

// Chain-specific aggregator configurations
export const AGGREGATOR_CONFIG: Partial<Record<SupportedChainIds, AggregatorConfig>> = {
  [linea.id]: {
    KYBER: {
      API: 'https://aggregator-api.kyberswap.com/linea/api/v1',
      NATIVE_ADDRESS: '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE',
    },
    ODOS: {
      API: 'https://api.odos.xyz/sor/quote/v2',
      ASSEMBLE_API: 'https://api.odos.xyz/sor/assemble',
      SOURCES: ['Wrapped Ether', 'Lynex Fusion', 'Lynex V1 Volatile', 'Lynex V1 Stable', 'Overnight Exchange'],
      REFERRAL_CODE: 1930311944,
    },
    OPENOCEAN: {
      API: 'https://open-api.openocean.finance/v3/linea',
      ENABLED_DEX_IDS: '19,18',
      CONNECTORS:
        '0x1a51b19CE03dbE0Cb44C1528E34a7EDD7771E9Af,0x63349BA5E1F71252eCD56E8F950D1A518B400b60,0xb79dd08ea68a908a97220c76d19a6aa9cbde4376,0x11d8680c7f8f82f623e840130eb06c33d9f90c89,0xB5beDd42000b71FddE22D3eE8a79Bd49A568fC8F',
      REFERRER: '0xDb73ba19F072D0Fbc865781Ba468A9F8B77aD2C4',
    },
  },
  [polygon.id]: {
    KYBER: {
      API: 'https://aggregator-api.kyberswap.com/polygon/api/v1',
      NATIVE_ADDRESS: '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE',
    },
  },
  [unichain.id]: {
    KYBER: {
      API: 'https://aggregator-api.kyberswap.com/unichain/api/v1',
      NATIVE_ADDRESS: '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE',
    },
    ODOS: {
      API: 'https://api.odos.xyz/sor/quote/v2',
      ASSEMBLE_API: 'https://api.odos.xyz/sor/assemble',
      SOURCES: ['Uniswap V2', 'Uniswap V3', 'Uniswap V4', 'Velodrome Slipstream', 'Wrapped Ether'],
      REFERRAL_CODE: null,
    },
  },
  [plasma.id]: {
    KYBER: {
      API: 'https://aggregator-api.kyberswap.com/plasma/api/v1',
      NATIVE_ADDRESS: '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE',
    },
    GLUEX: {
      API: 'https://router.gluex.xyz/v1',
      CHAIN_ID_STRING: 'plasma',
      API_KEY: 'NsTQCpICiuJDdk2wkGN1Ky74AdxgvawI',
      PARTNER_ID: '927bd1a14c1477ec2cbc6a31a71818141f1596e1bd7d79022ffb1b15401b2a1c',
      NATIVE_ADDRESS: '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE',
    },
  },
}

// Convert our Asset type to Uniswap SDK Token
const assetToToken = (asset: Asset): Token =>
  new Token(asset.chainId, asset.address, asset.decimals, asset.symbol, asset.name)

// Generate base tokens for each chain
const generateBaseTokens = (chainId: SupportedChainIds) => {
  const baseTokens: Token[] = []

  // Add WETH
  baseTokens.push(assetToToken(WRAPPED_NATIVE[chainId]))

  // Add protocol token
  baseTokens.push(assetToToken(PROTOCOL_TOKEN[chainId]))

  // Add stablecoins if they exist for this chain
  const chainStables = STABLECOINS[chainId]
  if (chainStables) {
    Object.values(chainStables).forEach(stable => {
      baseTokens.push(assetToToken(stable))
    })
  }

  // Add bluechips if they exist for this chain
  const chainBluechips = BLUECHIPS[chainId]
  if (chainBluechips) {
    Object.values(chainBluechips).forEach(bluechip => {
      baseTokens.push(assetToToken(bluechip))
    })
  }

  return baseTokens
}

// Construct bases for trades
export const BASES_TO_CHECK_TRADES_AGAINST = SUPPORTED_CHAIN_IDS.reduce(
  (acc, chainId) => ({
    ...acc,
    [chainId]: generateBaseTokens(chainId as SupportedChainIds),
  }),
  {} as Record<SupportedChainIds, Token[]>,
)

// Pinned pairs per chain
// This can be customized per chain
export const PINNED_PAIRS: Partial<Record<SupportedChainIds, [Token, Token][]>> = {
  [linea.id]: [[assetToToken(STABLECOINS[linea.id]?.USDC!), assetToToken(WRAPPED_NATIVE[linea.id])]],
  [zircuit.id]: [[assetToToken(STABLECOINS[zircuit.id]?.USDC!), assetToToken(WRAPPED_NATIVE[zircuit.id])]],
}

// Create a map of just stablecoin addresses per chain
export const STABLE_ADDRESSES: Record<SupportedChainIds, string[]> = Object.entries(STABLECOINS).reduce(
  (acc, [chainId, stables]) => ({
    ...acc,
    [chainId]: Object.values(stables).map(stable => stable.address.toLowerCase()),
  }),
  {} as Record<SupportedChainIds, string[]>,
)
