import { linea, zircuit } from 'viem/chains'

import { SupportedChainIds } from './chains'

interface ProjectServiceUrls {
  backend: string
  docs: string
  v1Graph: string
  fusionGraph: string
  blockGraph: string
}
// TODO: Setup environments for staging and production
const serviceUrls: Record<SupportedChainIds, ProjectServiceUrls> = {
  [linea.id]: {
    backend: 'https://staging-api.lynex.fi',
    docs: 'https://docs.thena.fi',
    v1Graph: 'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/lynex-v1/1.0.4/gn',
    fusionGraph: 'https://api.goldsky.com/api/public/project_cltyhthusbmxp01s95k9l8a1u/subgraphs/lynex-cl/v1.0.1/gn',
    blockGraph: 'https://graph-query.linea.build/subgraphs/name/blocklytics/ethereum-blocks',
  },
  [zircuit.id]: {
    backend: 'https://staging-api.ocelex.fi',
    docs: 'https://docs.thena.fi',
    v1Graph: 'https://zircuit-mainnet-547811d6713b.herokuapp.com/tracking/assets',
    fusionGraph: 'https://api.thena.fi/api/v1',
    blockGraph: 'https://api.thena.fi/api/v1',
  },
}

export default serviceUrls
