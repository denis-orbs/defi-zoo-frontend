import { ApolloClient, HttpLink, InMemoryCache } from '@apollo/client'
import { tac } from 'viem/chains'

// GraphQL endpoints for TAC chain
const INFO_GRAPH_URL = {
  [tac.id]: 'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/cl-analytics-tac/v1.0.0/gn',
}

const BLOCKS_GRAPH_URL = {
  [tac.id]: 'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/blocks-tac/v1.0.0/gn',
}

const FARMING_GRAPH_URL = {
  [tac.id]: 'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/farms-tac/v1.0.0/gn',
}

// Create Apollo Client instances
function createApolloClient(uri: string) {
  return new ApolloClient({
    link: new HttpLink({ uri }),
    cache: new InMemoryCache({
      typePolicies: {
        Pool: {
          keyFields: ['id'],
        },
        Token: {
          keyFields: ['id'],
          fields: {
            whitelistPools: {
              // Provide a default empty array if missing
              read(existing = []) {
                return existing
              },
            },
          },
        },
        Position: {
          keyFields: ['id'],
        },
      },
    }),
    defaultOptions: {
      query: {
        fetchPolicy: 'cache-first',
        errorPolicy: 'all',
      },
      watchQuery: {
        fetchPolicy: 'cache-and-network',
        errorPolicy: 'all',
      },
    },
  })
}

// Client instances for different subgraphs
export const integralInfoClient: Record<number, any> = {
  [tac.id]: createApolloClient(INFO_GRAPH_URL[tac.id]),
}

export const integralBlocksClient: Record<number, any> = {
  [tac.id]: createApolloClient(BLOCKS_GRAPH_URL[tac.id]),
}

export const integralFarmingClient: Record<number, any> = {
  [tac.id]: createApolloClient(FARMING_GRAPH_URL[tac.id]),
}

// Hook to get clients based on chain
export function useIntegralClients(chainId: number) {
  return {
    infoClient: integralInfoClient[chainId],
    blocksClient: integralBlocksClient[chainId],
    farmingClient: integralFarmingClient[chainId],
  }
}
