import { linea, polygon, tac, unichain, zircuit } from 'viem/chains'

import { injective, injectiveEvmTestnet, plasma, SupportedChainIds } from './chains'
import { isProduction } from './utils'

interface ProjectServiceUrls {
  backend: string
  docs: string
  v1Graph: string
  fusionGraph: string
  integralSubgraph?: string
  blockGraph: string
  listRepo: string
  rpcs?: string[]
}

// TODO: Setup environments for staging and production
const serviceUrls: Record<SupportedChainIds, ProjectServiceUrls> = {
  [linea.id]: {
    backend: isProduction ? 'https://prod-api.lynex.fi' : 'https://staging-api.lynex.fi',
    docs: 'https://lynex.gitbook.io/lynex-docs',
    v1Graph: 'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/lynex-v1/1.0.4/gn',
    fusionGraph: 'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/lynex-cl/v1.0.2/gn',
    listRepo: isProduction
      ? 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/main'
      : 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/staging',
    blockGraph: 'https://api.goldsky.com/api/public/project_cl8ylkiw00krx0hvza0qw17vn/subgraphs/blocks/linea/gn',
    rpcs: ['https://linea.drpc.org', 'https://rpc.linea.build', 'https://linea-rpc.publicnode.com'],
  },
  [zircuit.id]: {
    backend: isProduction ? 'https://api.ocelex.fi' : 'https://staging-api.ocelex.fi',
    docs: 'https://ocelex.gitbook.io/ocelex',
    v1Graph: 'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/ocelex/1.0.0/gn',
    fusionGraph:
      'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/ocelex-cl-graft/0.0.1/gn',
    listRepo: 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/main',
    blockGraph: 'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/blocks/zircuit/gn',
    rpcs: [
      'https://zircuit-mainnet.drpc.org',
      'https://zircuit1-mainnet.liquify.com',
      'https://zircuit1-mainnet.p2pify.com',
    ],
  },
  [polygon.id]: {
    backend: isProduction ? 'https://api-polygon.catex.fi' : 'https://staging-api-polygon.catex.fi',
    docs: 'https://catex.gitbook.io/catex',
    v1Graph: 'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/ocelex/1.0.0/gn',
    fusionGraph:
      'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/ocelex-cl-graft/0.0.1/gn',
    listRepo: 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/main',
    blockGraph: 'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/blocks/zircuit/gn',
    rpcs: ['https://rpc-mainnet.matic.quiknode.pro', 'https://polygon-bor-rpc.publicnode.com'],
  },
  [unichain.id]: {
    backend: isProduction ? 'https://api.catex.fi' : 'https://staging-api.catex.fi',
    docs: 'https://catex.gitbook.io/catex',
    v1Graph: 'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/ocelex/1.0.0/gn',
    fusionGraph:
      'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/ocelex-cl-graft/0.0.1/gn',
    listRepo: isProduction
      ? 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/main'
      : 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/staging',
    blockGraph: 'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/blocks/zircuit/gn',
    rpcs: [
      'https://unichain.drpc.org',
      'https://unichain.therpc.io',
      'https://0xrpc.io/uni',
      'https://unichain.therpc.io',
      'https://mainnet.unichain.org',
    ],
  },
  [injectiveEvmTestnet.id]: {
    backend: isProduction
      ? 'https://pumex-api-testnet-e59621f25cf1.herokuapp.com'
      : 'https://pumex-api-testnet-e59621f25cf1.herokuapp.com',
    docs: 'https://catex.gitbook.io/catex',
    v1Graph: 'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/ocelex/1.0.0/gn',
    fusionGraph: 'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/ocelex-cl/1.0.0/gn',
    listRepo: 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/feat/pumex-testnet',
    blockGraph: 'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/blocks/zircuit/gn',
    rpcs: ['https://k8s.testnet.json-rpc.injective.network'],
  },
  [injective.id]: {
    backend: isProduction
      ? 'https://pumex-api-staging-6532687c7cd7.herokuapp.com'
      : 'https://pumex-api-staging-6532687c7cd7.herokuapp.com',
    docs: 'https://pumex.gitbook.io/pumex',
    v1Graph: 'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/ocelex/1.0.0/gn',
    fusionGraph: 'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/ocelex-cl/1.0.0/gn',
    listRepo: 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/feat/pumex-mainnet',
    blockGraph: 'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/blocks/zircuit/gn',
    rpcs: ['https://sentry.evm-rpc.injective.network'],
  },
  [plasma.id]: {
    backend: isProduction
      ? 'https://ionex-staging-api-ca8600ed6f4e.herokuapp.com'
      : 'https://ionex-staging-api-ca8600ed6f4e.herokuapp.com',
    docs: 'https://ionex.gitbook.io/ionex-docs',
    v1Graph: 'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/v1-ionex/0.2/gn',
    fusionGraph: 'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/lynex-cl/v1.0.2/gn',
    listRepo: isProduction
      ? 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/feat/plasma'
      : 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/feat/plasma',
    blockGraph: 'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/plasma-blocks/0.1/gn',
    rpcs: ['https://rpc.plasma.to'],
  },
  [tac.id]: {
    backend: isProduction ? 'https://prod-api.lynex.fi' : 'https://snap-api-staging-d77bd520253c.herokuapp.com',
    docs: 'https://lynex.gitbook.io/lynex-docs',
    v1Graph: 'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/v1-snap/0.1/gn',
    fusionGraph:
      'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/cl-analytics-tac/v1.0.1/gn',
    integralSubgraph:
      'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/cl-analytics-tac/v1.0.1/gn',
    listRepo: isProduction
      ? 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/main'
      : 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/feat/snapTac',
    blockGraph: 'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/blocks-tac/v1.0.0/gn',
    rpcs: ['https://rpc.ankr.com/tac', 'https://rpc.tac.build'],
  },
}

export default serviceUrls
