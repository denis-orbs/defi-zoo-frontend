import { GraphQLClient } from 'graphql-request'
import { bsc, opBNB } from 'viem/chains'

export const v1GraphUrl = {
  [bsc.id]:
    'https://gateway.thegraph.com/api/85693c7d66ed04ec7560c454b20351b4/subgraphs/id/FKEt2N5VmSdEYcz7fYLPvvnyEUkReQ7rvmXzs6tiKCz1',
  [opBNB.id]:
    'https://open-platform-ap.nodereal.io/05d844a21964497bbbcaae823c36871b/opbnb-mainnet-graph-query/subgraphs/name/thena/exchange-v1',
}

export const fusionGraphUrl = {
  // eslint-disable-next-line max-len
  // eslint-disable-next-line max-len
  [bsc.id]:
    'https://gateway.thegraph.com/api/842c94dae7b8b17e92f6a8b2e4fdb6cc/subgraphs/id/Hnjf3ipVMCkQze3jmHp8tpSMgPmtPnXBR38iM4ix1cLt',
  [opBNB.id]:
    'https://open-platform-ap.nodereal.io/05d844a21964497bbbcaae823c36871b/opbnb-mainnet-graph-query/subgraphs/name/thena/exchange-fusion',
}

export const blockGraphUrl = {
  [bsc.id]: 'https://api.studio.thegraph.com/query/53404/thena-bsc-blocks/version/latest',
  [opBNB.id]:
    'https://open-platform-ap.nodereal.io/05d844a21964497bbbcaae823c36871b/opbnb-mainnet-graph-query/subgraphs/name/thena/opbnb-blocks',
}

// export const v4GraphUrl = 'https://stg-thena-squid.zinza.com.vn/graphql'
// export const v4GraphWsUrl = 'wss://stg-thena-squid.zinza.com.vn/graphql'

export const v4GraphUrl = 'https://squid.subsquid.io/thena-squid/v/v4/graphql'
export const v4GraphWsUrl = 'wss://squid.subsquid.io/thena-squid/v/v4/graphql'

export const v4SubGraphT2EUrl = 'https://api.studio.thegraph.com/query/70764/thena-subgraph/version/latest'

export const v1Client = {
  [bsc.id]: new GraphQLClient(v1GraphUrl[bsc.id]),
  [opBNB.id]: new GraphQLClient(v1GraphUrl[opBNB.id]),
}

export const fusionClient = {
  [bsc.id]: new GraphQLClient(fusionGraphUrl[bsc.id]),
  [opBNB.id]: new GraphQLClient(fusionGraphUrl[opBNB.id]),
}

export const blockClient = {
  [bsc.id]: new GraphQLClient(blockGraphUrl[bsc.id]),
  [opBNB.id]: new GraphQLClient(blockGraphUrl[opBNB.id]),
}

export const v4Client = new GraphQLClient(v4GraphUrl)
export const v4ClientSubGraphT2E = new GraphQLClient(v4SubGraphT2EUrl)
