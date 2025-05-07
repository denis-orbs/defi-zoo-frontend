import { defineChain } from 'viem'
import { linea, polygon, zircuit } from 'viem/chains'

// Define Injective EVM Chains
export const injectiveEvmTestnet = defineChain({
  id: 999,
  name: 'Injective EVM Testnet',
  nativeCurrency: {
    decimals: 18,
    name: 'Injective',
    symbol: 'INJ',
  },
  rpcUrls: {
    default: {
      http: ['https://k8s.testnet.evmix.json-rpc.injective.network'],
    },
  },
  blockExplorers: {
    default: {
      name: 'Blockscout',
      url: 'https://k8s.testnet.evm.blockscout.injective.network',
    },
  },
  contracts: {
    multicall3: {
      address: '0xcA11bde05977b3631167028862bE2a173976CA11',
      blockCreated: 7336830,
    },
  },
})

// export const injectiveEvm = defineChain({
//   id: 2525,
//   name: 'Injective EVM',
//   nativeCurrency: {
//     decimals: 18,
//     name: 'Injective',
//     symbol: 'INJ',
//   },
//   rpcUrls: {
//     default: {
//       http: ['https://mainnet.rpc.inevm.com/http'],
//     },
//   },
//   blockExplorers: {
//     default: {
//       name: 'Blockscout',
//       url: 'https://explorer.inevm.com',
//     },
//   },
//   contracts: {
//     multicall3: {
//       address: '0xcA11bde05977b3631167028862bE2a173976CA11',
//       blockCreated: 7336830, // Using same value as testnet for now
//     },
//   },
// })

// Add supported chains here
export const SUPPORTED_CHAINS = [linea, zircuit, polygon, injectiveEvmTestnet] as const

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

// const DEFAULT_CLAIM_GAS = '12000000'

export const CHAIN_CLAIM_GAS: Record<SupportedChainIds, string> = {
  [linea.id]: '4500000',
  [zircuit.id]: '8000000',
  [polygon.id]: '12000000',
  [injectiveEvmTestnet.id]: '8000000',
}

export const CHAIN_POOL_LIMIT_THRESHOLD: Record<SupportedChainIds, string> = {
  [linea.id]: 'onlyIsAlive=true&tvlGt=35000',
  [zircuit.id]: 'onlyIsAlive=true',
  [polygon.id]: '',
  [injectiveEvmTestnet.id]: 'onlyIsAlive=true',
}

// Start time for the protocol. Used for the epoch timer.
export const V1_MULTI_CHAIN_START_TIME: Record<SupportedChainIds, number> = {
  [linea.id]: 1707955200,
  [zircuit.id]: 1733961600,
  [polygon.id]: 0,
  [injectiveEvmTestnet.id]: 0,
}
