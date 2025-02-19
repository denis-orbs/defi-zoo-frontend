import { linea, polygon, zircuit } from 'viem/chains'

import { Token } from '@/lib/sdk'
import { Asset } from '@/state/assets/types'

import { SUPPORTED_CHAIN_IDS, SupportedChainIds } from './chains'
import { BLUECHIPS, PROTOCOL_TOKEN, STABLECOINS, WRAPPED_NATIVE } from './tokens'

export enum QuoteSource {
  FUSION = 'Fusion',
  V1 = 'V1',
  KYBER = 'KyberSwap',
  ODOS = 'Odos',
  OPENOCEAN = 'OpenOcean',
  LIQUIDITY_HUB = 'LiquidityHub',
}

export const CHAIN_QUOTE_SOURCES: Record<SupportedChainIds, { source: QuoteSource; enabled: boolean }[]> = {
  [linea.id]: [
    { source: QuoteSource.ODOS, enabled: true },
    // { source: QuoteSource.OPENOCEAN, enabled: false }, Need to enable again
    { source: QuoteSource.KYBER, enabled: true },
    { source: QuoteSource.FUSION, enabled: true },
    { source: QuoteSource.V1, enabled: true },
  ],
  [zircuit.id]: [
    { source: QuoteSource.FUSION, enabled: true },
    { source: QuoteSource.V1, enabled: true },
  ],
  [polygon.id]: [
    { source: QuoteSource.ODOS, enabled: true },
    { source: QuoteSource.KYBER, enabled: true },
  ],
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
