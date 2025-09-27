import { useChainId } from 'wagmi'

import { blocksClient, farmingClient, infoClient, limitOrderClient, uniswapInfoClient } from '@/graphql/clients'

export function useClients() {
  const chainId = useChainId()

  return {
    infoClient: infoClient[chainId],
    uniswapInfoClient,
    blocksClient: blocksClient[chainId],
    farmingClient: farmingClient[chainId],
    limitOrderClient: limitOrderClient[chainId],
  }
}
