import { SmartRouter } from '@cryptoalgebra/router-custom-pools-and-sliding-fee'
import { GraphQLClient } from 'graphql-request'
import { createPublicClient, http } from 'viem'

import { serviceUrls } from '@/config'
import { SupportedChainIds } from '@/config/chains'

/// @note: This file should help to not have to deploy a new SDK per chain
// Initialize SmartRouter static properties for chains that don't have them
export function initializeSmartRouterForChain(chainId: SupportedChainIds) {
  // Check if already initialized
  if (SmartRouter.publicClient?.[chainId] && SmartRouter.v3SubgraphClient?.[chainId]) {
    return // Already initialized
  }

  // Get RPC URL for the chain
  const rpcUrl = serviceUrls[chainId]?.rpcs?.[0]
  const graphUrl = serviceUrls[chainId]?.integralSubgraph

  if (!rpcUrl || !graphUrl) {
    console.warn(`Missing RPC or Graph URL for chain ${chainId}`)
    return
  }

  // Create public client if not exists
  if (!SmartRouter.publicClient) {
    // @ts-ignore - Initialize object if needed
    SmartRouter.publicClient = {}
  }

  if (!SmartRouter.publicClient[chainId]) {
    const publicClient = createPublicClient({
      chain: {
        id: chainId,
        name: `Chain ${chainId}`,
        network: `chain-${chainId}`,
        nativeCurrency: {
          name: 'Native',
          symbol: 'NATIVE',
          decimals: 18,
        },
        rpcUrls: {
          default: { http: [rpcUrl] },
          public: { http: [rpcUrl] },
        },
      },
      transport: http(rpcUrl),
    })

    // @ts-ignore - Add to static property
    SmartRouter.publicClient[chainId] = publicClient
  }

  // Create subgraph client if not exists
  if (!SmartRouter.v3SubgraphClient) {
    // @ts-ignore - Initialize object if needed
    SmartRouter.v3SubgraphClient = {}
  }

  if (!SmartRouter.v3SubgraphClient[chainId]) {
    const graphClient = new GraphQLClient(graphUrl)
    // @ts-ignore - Add to static property
    SmartRouter.v3SubgraphClient[chainId] = graphClient
  }

  // Initialize quote provider if not exists (optional - will use default if not set)
  if (!SmartRouter.quoteProvider) {
    // @ts-ignore - Initialize object if needed
    SmartRouter.quoteProvider = {}
  }

  console.log(`SmartRouter initialized for chain ${chainId}`)
}

// Initialize SmartRouter for all supported chains
export function initializeSmartRouter() {
  const supportedChains = Object.keys(serviceUrls).map(Number) as SupportedChainIds[]

  supportedChains.forEach(chainId => {
    if (serviceUrls[chainId]?.fusionGraph) {
      try {
        initializeSmartRouterForChain(chainId)
      } catch (error) {
        console.error(`Failed to initialize SmartRouter for chain ${chainId}:`, error)
      }
    }
  })
}

// Check if SmartRouter is properly configured for a chain
export function isSmartRouterConfigured(chainId: number): boolean {
  return Boolean(SmartRouter.publicClient?.[chainId] && SmartRouter.v3SubgraphClient?.[chainId])
}

// Get SmartRouter configuration for a chain
export function getSmartRouterConfig(chainId: number) {
  if (!isSmartRouterConfigured(chainId)) {
    initializeSmartRouterForChain(chainId as SupportedChainIds)
  }

  return {
    publicClient: SmartRouter.publicClient?.[chainId],
    subgraphClient: SmartRouter.v3SubgraphClient?.[chainId],
    quoteProvider: SmartRouter.quoteProvider?.[chainId],
  }
}
