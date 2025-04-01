import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { headers } from 'next/headers'
import { Suspense } from 'react'
import { cookieToInitialState } from 'wagmi'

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
export const dynamic = 'force-dynamic'

// Define consistent query keys - make sure these match what's used in hooks
const POOLS_QUERY_KEY = 'basePools'
const ASSETS_QUERY_KEY = 'baseAssets'
const PAIRS_QUERY_KEY = 'pairs'

async function fetchData() {
  try {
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

    console.log(pairs.length)

    // Set cache data
    queryClient.setQueryData([PAIRS_QUERY_KEY, chainId], pairs)
    queryClient.setQueryData([POOLS_QUERY_KEY, chainId, assets], basePools)

    return {
      dehydratedState: serializeData(dehydrate(queryClient)),
      initialPools: basePools,
      initialPairs: pairs,
    }
  } catch (error) {
    console.error('Error fetching data server-side:', error)
    return { dehydratedState: null, initialPools: [], initialPairs: [] }
  }
}

async function PoolsContent() {
  const { dehydratedState, initialPairs, initialPools } = await fetchData()

  return (
    <HydrationBoundary state={dehydratedState}>
      <ClientPoolsDataWrapper initialPairs={initialPairs} initialPools={initialPools} />
    </HydrationBoundary>
  )
}

export default function PoolsPage() {
  return (
    <div>
      <Suspense
        fallback={
          <div className='flex flex-col gap-4'>
            <ClientPoolsDataWrapper initialPairs={[]} initialPools={[]} isLoading />
          </div>
        }
      >
        <PoolsContent />
      </Suspense>
    </div>
  )
}
