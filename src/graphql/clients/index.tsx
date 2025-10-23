import { ApolloClient, NormalizedCacheObject } from '@apollo/client'

import {
  BLOCKS_GRAPH_URL,
  FARMING_GRAPH_URL,
  INFO_GRAPH_URL,
  LIMIT_ORDERS_GRAPH_URL,
  UNISWAP_GRAPH_URL,
} from '@/constant/graphql-urls'

import { createApolloClient } from '../utils/createApolloClient'

const integralTypePolicies = {
  Pool: { keyFields: ['id'] },
  Token: {
    keyFields: ['id'],
    fields: {
      whitelistPools: {
        read(existing = []) {
          return existing
        },
      },
    },
  },
  Position: { keyFields: ['id'] },
}

export const infoClient: Record<number, ApolloClient<NormalizedCacheObject>> = Object.fromEntries(
  Object.entries(INFO_GRAPH_URL).map(([chainId, url]) => [
    Number(chainId),
    createApolloClient(url, undefined, {
      typePolicies: integralTypePolicies,
      defaultOptions: {
        query: { fetchPolicy: 'cache-first', errorPolicy: 'all' },
        watchQuery: { fetchPolicy: 'cache-and-network', errorPolicy: 'all' },
      },
    }),
  ]),
)

export const limitOrderClient: Record<number, ApolloClient<NormalizedCacheObject>> = Object.fromEntries(
  Object.entries(LIMIT_ORDERS_GRAPH_URL).map(([chainId, url]) => [Number(chainId), createApolloClient(url)]),
)

export const blocksClient: Record<number, ApolloClient<NormalizedCacheObject>> = Object.fromEntries(
  Object.entries(BLOCKS_GRAPH_URL).map(([chainId, url]) => [Number(chainId), createApolloClient(url)]),
)

export const farmingClient: Record<number, ApolloClient<NormalizedCacheObject>> = Object.fromEntries(
  Object.entries(FARMING_GRAPH_URL).map(([chainId, url]) => [Number(chainId), createApolloClient(url)]),
)

const { VITE_GRAPH_API_KEY } = process.env

export const uniswapInfoClient: ApolloClient<NormalizedCacheObject> = createApolloClient(
  UNISWAP_GRAPH_URL,
  VITE_GRAPH_API_KEY,
)
