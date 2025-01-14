import { GraphQLClient } from 'graphql-request'

import { SUPPORTED_CHAINS, SupportedChainIds } from '../config/chains'
import serviceUrls from '../config/serviceUrls'

// Create clients dynamically based on supported chains
export const v1Client = Object.fromEntries(
  SUPPORTED_CHAINS.map(chain => [chain.id, new GraphQLClient(serviceUrls[chain.id].v1Graph)]),
) as Record<SupportedChainIds, GraphQLClient>

export const fusionClient = Object.fromEntries(
  SUPPORTED_CHAINS.map(chain => {
    const headers = serviceUrls[chain.id].fusionKey ? { 'api-key': serviceUrls[chain.id].fusionKey } : {}

    return [chain.id, new GraphQLClient(serviceUrls[chain.id].fusionGraph, { headers })]
  }),
) as Record<SupportedChainIds, GraphQLClient>

export const blockClient = Object.fromEntries(
  SUPPORTED_CHAINS.map(chain => [chain.id, new GraphQLClient(serviceUrls[chain.id].blockGraph)]),
) as Record<SupportedChainIds, GraphQLClient>

// Keep existing v4 clients as they seem to be global
export const v4GraphUrl = 'https://squid.subsquid.io/thena-squid/v/v4/graphql'
export const v4GraphWsUrl = 'wss://squid.subsquid.io/thena-squid/v/v4/graphql'
export const v4SubGraphT2EUrl = 'https://api.studio.thegraph.com/query/70764/thena-subgraph/version/latest'

export const v4Client = new GraphQLClient(v4GraphUrl)
export const v4ClientSubGraphT2E = new GraphQLClient(v4SubGraphT2EUrl)
