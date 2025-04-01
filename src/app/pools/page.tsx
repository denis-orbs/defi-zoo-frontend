import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { headers } from 'next/headers'
import { Suspense } from 'react'
import { cookieToInitialState } from 'wagmi'

import SkeletonPoolsDataWrapper from '@/app/pools/SkeletonPoolsDataWrapper'
import { getNewQueryClient } from '@/lib/query-client'
import { serializeData } from '@/lib/serialization'
import { getSafeChainIdFromState } from '@/lib/serverSafeChain'
import { wagmiConfig } from '@/lib/wagmi'
import { fetchAssets } from '@/state/assets/queries'
import { fetchPairs } from '@/state/pairs/queries'
import { fetchPools } from '@/state/pools/queries'

import ClientPoolsDataWrapper from './ClientPoolsDataWrapper'

// Set the revalidation time for ISR - cache will be invalidated after this time
export const revalidate = 30 // revalidate every 30 seconds

// Define consistent query keys - make sure these match what's used in hooks
const POOLS_QUERY_KEY = 'basePools'
const ASSETS_QUERY_KEY = 'baseAssets'
const PAIRS_QUERY_KEY = 'pairs'

// Create a separate component for the data fetching part
async function fetchPoolsData() {
  const queryClient = getNewQueryClient()

  // Get initial state from cookies to determine user's chain
  let wagmiState
  try {
    const headersList = headers()
    wagmiState = cookieToInitialState(wagmiConfig, headersList.get('cookie'))
  } catch (error) {
    console.warn('Could not parse wagmi state from cookies:', error)
  }

  // Get the chain ID safely, using wagmi state when available
  const chainId = getSafeChainIdFromState(wagmiState)

  // Fetch assets first as it's needed for other calls
  const assets = await fetchAssets({ chainId })
  queryClient.setQueryData([ASSETS_QUERY_KEY, chainId], assets)

  // Fetch pairs and pools in parallel since they both depend on assets but not on each other
  const [pairs, basePools] = await Promise.all([
    fetchPairs({ chainId, assets, query: 'limit=11&sortBy=tvlUSD' }),
    fetchPools({ chainId, assets, query: 'onlyIsAlive=true&tvlGt=20000' }),
  ])

  // Set cache data
  queryClient.setQueryData([PAIRS_QUERY_KEY, chainId], pairs)
  queryClient.setQueryData([POOLS_QUERY_KEY, chainId, assets], basePools)

  const dehydratedState = serializeData(dehydrate(queryClient))

  return { dehydratedState, pairs, basePools }
}

// Non-async component that uses the fetched data
function PoolsContent({ dehydratedState, pairs, basePools }: Awaited<ReturnType<typeof fetchPoolsData>>) {
  return (
    <HydrationBoundary state={dehydratedState}>
      {/* <SkeletonPoolsDataWrapper /> */}
      <ClientPoolsDataWrapper initialPairs={pairs} initialPools={basePools} />
    </HydrationBoundary>
  )
}

// Non-async parent component
export default async function PoolsPage() {
  const { dehydratedState, pairs, basePools } = await fetchPoolsData()

  return (
    <div>
      <Suspense
        fallback={
          <div className='flex flex-col gap-4'>
            <SkeletonPoolsDataWrapper />
            {/* <ClientPoolsDataWrapper initialPairs={[]} initialPools={[]} isLoading /> */}
          </div>
        }
      >
        <PoolsContent dehydratedState={dehydratedState} pairs={pairs} basePools={basePools} />
      </Suspense>
    </div>
  )
}
