import { useQuery } from '@tanstack/react-query'
import { useChainId } from 'wagmi'

import { useAssets } from '@/state/assets'

import { fetchPools } from './queries'
import { Pool } from './types'

export function usePools() {
  const chainId = useChainId()
  const { data: assets } = useAssets()

  // Base pools query
  const poolsQuery = useQuery<Pool[], Error>({
    queryKey: ['pools', chainId],
    queryFn: () => fetchPools({ chainId, assets }),
    enabled: !!assets,
    placeholderData: [],
  })

  // // User data query
  // const userPoolsQuery = useQuery({
  //   queryKey: ['pools', chainId, 'user', address],
  //   queryFn: () =>
  //     fetchUserPoolData({
  //       chainId,
  //       address: address!,
  //       pools: poolsQuery.data || [],
  //     }),
  //   enabled: !!address && !!poolsQuery.data?.length,
  // })

  // Return combined data
  return {
    ...poolsQuery,
    data: poolsQuery.data,
  }
}

export function useGauges() {
  const { data: pools, ...rest } = usePools()
  return {
    ...rest,
    data: pools?.filter(pool => pool.gauge.isAlive) ?? [],
  }
}

export function useFusions() {
  const { data: pools, ...rest } = usePools()
  return {
    ...rest,
    data: pools?.filter(pool => pool.isFusion) ?? [],
  }
}

export function useConstantProducts() {
  const { data: pools, ...rest } = usePools()
  return {
    ...rest,
    data: pools?.filter(pool => !pool.isFusion) ?? [],
  }
}
