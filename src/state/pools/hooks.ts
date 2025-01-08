import { useQuery } from '@tanstack/react-query'

import { useAssets } from '@/state/assets'

import { fetchPools } from './queries'
import { Pool } from './types'

export function usePools({ chainId }: { chainId: number }) {
  const { data: assets } = useAssets({ chainId })
  return useQuery<Pool[], Error>({
    queryKey: ['pools', chainId],
    queryFn: () => fetchPools({ chainId, assets }),
    enabled: !!assets,
    placeholderData: [],
    // staleTime: 30000,
    // refetchInterval: 60000,
  })
}

export function useGauges({ chainId }: { chainId: number }) {
  const { data: pools, ...rest } = usePools({ chainId })
  return {
    ...rest,
    data: pools?.filter(pool => pool.gauge.isAlive) ?? [],
  }
}

export function useFusions({ chainId }: { chainId: number }) {
  const { data: pools, ...rest } = usePools({ chainId })
  return {
    ...rest,
    data: pools?.filter(pool => pool.isFusion) ?? [],
  }
}

export function useConstantProducts({ chainId }: { chainId: number }) {
  const { data: pools, ...rest } = usePools({ chainId })
  return {
    ...rest,
    data: pools?.filter(pool => !pool.isFusion) ?? [],
  }
}
