import { defineChain } from 'viem'
import { linea, polygon, tac, unichain, zircuit } from 'viem/chains'

// Define Injective EVM Chains
export const injectiveEvmTestnet = defineChain({
  id: 1439,
  name: 'Injective EVM Testnet',
  nativeCurrency: {
    decimals: 18,
    name: 'Injective',
    symbol: 'INJ',
  },
  rpcUrls: {
    default: {
      http: ['https://k8s.testnet.json-rpc.injective.network'],
    },
  },
  blockExplorers: {
    default: {
      name: 'Blockscout',
      url: 'https://testnet.blockscout.injective.network',
    },
  },
  contracts: {
    multicall3: {
      address: '0xcA11bde05977b3631167028862bE2a173976CA11',
      blockCreated: 80292147,
    },
  },
})

export const injective = defineChain({
  id: 1776,
  name: 'Injective',
  nativeCurrency: {
    decimals: 18,
    name: 'Injective',
    symbol: 'INJ',
  },
  rpcUrls: {
    default: {
      http: ['https://sentry.evm-rpc.injective.network'],
    },
  },
  blockExplorers: {
    default: {
      name: 'Blockscout',
      url: 'https://blockscout.injective.network',
    },
  },
  contracts: {
    multicall3: {
      address: '0xcA11bde05977b3631167028862bE2a173976CA11',
      blockCreated: 127255206,
    },
  },
})

export const isDefiZoo = process.env.NEXT_PUBLIC_DEFI_ZOO === 'true'

// TODO: Remove as soon as Viem adds multicall address to default plasma chain
export const plasma = defineChain({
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
export const SUPPORTED_CHAINS = [linea, zircuit, polygon, injective, unichain, injectiveEvmTestnet, plasma, tac]

export type SupportedChainIds = (typeof SUPPORTED_CHAINS)[number]['id']

export const SUPPORTED_CHAIN_IDS = SUPPORTED_CHAINS.map(chain => chain.id)

export const CHAIN_QUERY_PARAM_NAMES: Record<SupportedChainIds, string> = {
  [linea.id]: 'linea',
  [zircuit.id]: 'zircuit',
  [polygon.id]: 'polygon',
  [unichain.id]: 'unichain',
  [injective.id]: 'injective',
  [injectiveEvmTestnet.id]: 'injective-evm-testnet',
  [plasma.id]: 'plasma',
  [tac.id]: 'tac',
}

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

export function isValidChainName(chainName: string): boolean {
  const normalizedName = chainName.toLowerCase()
  return (
    SUPPORTED_CHAINS.some(chain => chain.name.toLowerCase() === normalizedName) ||
    Object.values(CHAIN_QUERY_PARAM_NAMES).some(queryName => queryName === normalizedName)
  )
}

export function getChainIdByName(chainName: string): SupportedChainIds | null {
  const normalizedName = chainName.toLowerCase()

  for (const [chainKey, queryName] of Object.entries(CHAIN_QUERY_PARAM_NAMES)) {
    if (queryName === normalizedName) {
      return Number(chainKey) as SupportedChainIds
    }
  }

  const chainDetails = SUPPORTED_CHAINS.find(chain => chain.name.toLowerCase() === normalizedName)
  return chainDetails ? (chainDetails.id as SupportedChainIds) : null
}

export function getChainQueryName(chainId: SupportedChainIds): string {
  return CHAIN_QUERY_PARAM_NAMES[chainId] ?? getSupportedChainById(chainId).name.toLowerCase()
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
  [injective.id]: '8000000',
  [injectiveEvmTestnet.id]: '8000000',
  [plasma.id]: '12000000',
  [tac.id]: '12000000',
}

export const CHAIN_POOL_LIMIT_THRESHOLD: Record<SupportedChainIds, string> = {
  [linea.id]: 'onlyIsAlive=true&tvlGt=35000',
  [zircuit.id]: 'onlyIsAlive=true',
  [polygon.id]: '',
  [unichain.id]: '',
  [injective.id]: 'onlyIsAlive=true',
  [injectiveEvmTestnet.id]: 'onlyIsAlive=true',
  [plasma.id]: '',
  [tac.id]: '',
}

export const V1_MULTI_CHAIN_START_TIME: Record<SupportedChainIds, number> = {
  [linea.id]: 1707955200,
  [zircuit.id]: 1733961600,
  [polygon.id]: 0,
  [unichain.id]: 0,
  [injective.id]: 0,
  [injectiveEvmTestnet.id]: 0,
  [plasma.id]: 0,
  [tac.id]: 1735689600,
}
