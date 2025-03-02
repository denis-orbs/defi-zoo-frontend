import { dehydrate, HydrationBoundary } from '@tanstack/react-query'

import { getActiveChainId } from '@/config'
import { prefetchQuery } from '@/lib/prefetch'
import { getQueryClient } from '@/lib/query-client'
import { serializeData } from '@/lib/serialization'
import { fetchAssets } from '@/state/assets/queries'
import { enrichPoolsWithGaugeData, fetchPools } from '@/state/pools/queries'
import { enrichPoolsWithPreMiningData } from '@/state/preMining/queries'

import Pools from './pools'

// Set the revalidation time for ISR - cache will be invalidated after this time
export const revalidate = 60 // revalidate every 60 seconds

async function fetchData() {
  // Use the optimized query client from our new utility
  const queryClient = getQueryClient()

  // Get the current chain ID
  const chainId = getActiveChainId()

  // Use prefetchQuery for assets - this handles caching for us
  const assets = await fetchAssets({ chainId })
  await prefetchQuery({
    queryKey: ['baseAssets', chainId],
    queryFn: () => Promise.resolve(assets),
  })

  await prefetchQuery({
    queryKey: ['verifiedAssets', chainId, assets.length],
    queryFn: () => Promise.resolve(assets),
  })

  // Fetch remaining data maintaining your existing flow
  const pools = await fetchPools({ chainId, assets })
  const enrichedPools = await enrichPoolsWithGaugeData(pools, assets)

  // Cache pools data
  await prefetchQuery({
    queryKey: ['pools', chainId],
    queryFn: () => Promise.resolve(enrichedPools),
  })

  // Prefetch pre-mining data
  const preMiningPools = await enrichPoolsWithPreMiningData({
    chainId,
    pools: enrichedPools || [],
  })

  console.log('preMiningPools', preMiningPools)

  await prefetchQuery({
    queryKey: ['preMiningPools', chainId],
    queryFn: () => Promise.resolve(preMiningPools),
  })

  // Also cache under the generic 'pools' key for backward compatibility
  queryClient.setQueryData(['pools'], enrichedPools)

  return {
    dehydratedState: serializeData(dehydrate(queryClient)),
  }
}

export default async function MiningPage() {
  const { dehydratedState } = await fetchData()

  return (
    <HydrationBoundary state={dehydratedState}>
      <Pools />
    </HydrationBoundary>
  )
}
