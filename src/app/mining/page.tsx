import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query'

import { getActiveChainId } from '@/config'
import { serializeData } from '@/lib/serialization'
import { fetchAssets } from '@/state/assets/queries'
import { enrichPoolsWithGaugeData, fetchPools } from '@/state/pools/queries'
import { enrichPoolsWithPreMiningData } from '@/state/preMining/queries'

import Pools from './pools'

// Set the revalidation time for ISR - cache will be invalidated after this time
export const revalidate = 60 // revalidate every 60 seconds

async function fetchData() {
  // Create a server-side query client
  const queryClient = new QueryClient()

  // Get the current chain ID
  const chainId = getActiveChainId()

  // Fetch base data
  const assets = await fetchAssets({ chainId })
  const pools = await fetchPools({ chainId, assets })
  const enrichedPools = await enrichPoolsWithGaugeData(pools, assets)
  const preMiningPools = await enrichPoolsWithPreMiningData({
    chainId,
    pools: enrichedPools || [],
  })

  // Cache the data in React Query
  queryClient.setQueryData(['baseAssets', chainId], assets)
  queryClient.setQueryData(['verifiedAssets', chainId, assets.length], assets)
  queryClient.setQueryData(['pools', chainId], enrichedPools)
  queryClient.setQueryData(['preMiningPools', chainId], preMiningPools)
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
