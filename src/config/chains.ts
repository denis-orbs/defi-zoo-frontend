import { defineChain } from 'viem'
import { linea, plasma, polygon, tac, unichain, zircuit } from 'viem/chains'

export const isDefiZoo = process.env.NEXT_PUBLIC_DEFI_ZOO === 'true'

// TODO: Remove as soon as Viem adds multicall address to default plasma chain
const extendedPlasma = defineChain({
  id: 9745,
  name: 'Plasma',
  nativeCurrency: {
    name: 'Plasma',
    symbol: 'XPL',
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: ['https://rpc.plasma.to'],
    },
  },
  blockExplorers: {
    default: {
      name: 'PlasmaScan',
      url: 'https://plasmascan.to',
    },
  },
  contracts: {
    multicall3: {
      address: '0xcA11bde05977b3631167028862bE2a173976CA11',
      blockCreated: 42,
    },
  },
})

// Add supported chains here
export const SUPPORTED_CHAINS = [linea, zircuit, polygon, unichain, extendedPlasma, tac]

export const SUPPORTED_CHAIN_IDS = SUPPORTED_CHAINS.map(chain => chain.id)

export type SupportedChainIds = (typeof SUPPORTED_CHAINS)[number]['id']

// Helper functions for chains
export function getSupportedChainById(chainId: SupportedChainIds) {
  const chain = SUPPORTED_CHAINS.find(supportedChain => supportedChain.id === chainId)
  if (!chain) {
    throw new Error(`Chain ID ${chainId} is not supported`)
  }
  return chain
}

export function getBlockExplorerUrl(chainId: SupportedChainIds): string {
  const chain = getSupportedChainById(chainId)
  if (!chain.blockExplorers?.default) {
    throw new Error(`No block explorer found for chain ID ${chainId}`)
  }
  return chain.blockExplorers.default.url
}

// Orders chains so that the default chain (from env) appears first
// This is crucial for Wagmi's initialization as it attempts to connect
// to chains in the order they are provided
export function getOrderedChains() {
  const defaultChainId = Number(process.env.NEXT_PUBLIC_DEFAULT_CHAIN_ID)

  return [...SUPPORTED_CHAINS].sort((a, b) => {
    if (a.id === defaultChainId) return -1
    if (b.id === defaultChainId) return 1
    return 0
  })
}

export function isWrongNetwork(chainId: number) {
  const defaultChainId = Number(process.env.NEXT_PUBLIC_DEFAULT_CHAIN_ID)
  const allowedChains = isDefiZoo ? SUPPORTED_CHAIN_IDS : [defaultChainId]
  return !allowedChains.includes(chainId)
}

export function getCorrectChainId(chainId: number) {
  const defaultChainId = Number(process.env.NEXT_PUBLIC_DEFAULT_CHAIN_ID)
  const allowedChains = isDefiZoo ? SUPPORTED_CHAIN_IDS : [defaultChainId]
  return allowedChains.includes(chainId) ? chainId : defaultChainId
}

// const DEFAULT_CLAIM_GAS = '12000000'

export const CHAIN_CLAIM_GAS: Record<SupportedChainIds, string> = {
  [linea.id]: '4500000',
  [zircuit.id]: '8000000',
  [polygon.id]: '12000000',
  [unichain.id]: '12000000',
  [plasma.id]: '',
  [tac.id]: '12000000',
}

export const CHAIN_POOL_LIMIT_THRESHOLD: Record<SupportedChainIds, string> = {
  [linea.id]: 'onlyIsAlive=true&tvlGt=35000',
  [zircuit.id]: 'onlyIsAlive=true',
  [polygon.id]: '',
  [unichain.id]: '',
  [plasma.id]: '',
  [tac.id]: '',
}

export const V1_MULTI_CHAIN_START_TIME: Record<SupportedChainIds, number> = {
  [linea.id]: 1707955200,
  [zircuit.id]: 1733961600,
  [polygon.id]: 0,
  [unichain.id]: 0,
  [plasma.id]: 0,
  [tac.id]: 1735689600,
}
