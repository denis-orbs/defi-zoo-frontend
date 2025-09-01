import { tac } from 'viem/chains'

// Uses Uniswap analytics data to populate charts and DEX stats (for visual purposes only)
export const USE_UNISWAP_PLACEHOLDER_DATA = true
export const UNISWAP_GRAPH_URL =
  'https://gateway.thegraph.com/api/subgraphs/id/Hnjf3ipVMCkQze3jmHp8tpSMgPmtPnXBR38iM4ix1cLt' // actually it's Thena Fusion BSC Mainnet

export const INFO_GRAPH_URL = {
  [tac.id]: 'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/cl-analytics-tac/v1.0.0/gn',
}

export const BLOCKS_GRAPH_URL = {
  [tac.id]: 'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/blocks-tac/v1.0.0/gn',
}

export const FARMING_GRAPH_URL = {
  [tac.id]: 'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/farms-tac/v1.0.0/gn',
}

export const LIMIT_ORDERS_GRAPH_URL = {
  [tac.id]: 'https://api.studio.thegraph.com/query/50593/limit-orders/v0.0.1',
}
