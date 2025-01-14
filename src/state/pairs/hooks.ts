import { useQuery } from '@tanstack/react-query'
import { useChainId } from 'wagmi'

import { useAssets } from '@/state/assets'

import { fetchPairs } from './queries'
import { Pair } from './types'

// Not used yet
export function usePairs() {
  const chainId = useChainId()
  const { data: assets } = useAssets()

  return useQuery<Pair[], Error>({
    queryKey: ['pairs', chainId],
    queryFn: () => fetchPairs({ chainId, assets: assets! }),
    enabled: !!assets,
    placeholderData: [],
  })
}

export function useFusionPairs() {
  const { data: pairs, ...rest } = usePairs()
  return {
    ...rest,
    data: pairs?.filter(pair => pair.isFusion) ?? [],
  }
}

export function useStablePairs() {
  const { data: pairs, ...rest } = usePairs()
  return {
    ...rest,
    data: pairs?.filter(pair => pair.isStable) ?? [],
  }
}
