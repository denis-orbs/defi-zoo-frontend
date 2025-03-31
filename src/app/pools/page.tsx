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

import Pools from './pools'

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

    // First fetch assets for token images
    const assets = await fetchAssets({ chainId })

    // Directly set the assets in the query cache
    queryClient.setQueryData([ASSETS_QUERY_KEY, chainId], assets)

    // Fetch pairs data which is needed by the Pools component
    const pairs = await fetchPairs({ chainId, assets, query: 'limit=11&sortBy=tvlUSD' })

    console.log(pairs.length)

    // Set pairs data in cache
    queryClient.setQueryData([PAIRS_QUERY_KEY, chainId], pairs)

    // Now fetch pools with the assets included
    const basePools = await fetchPools({ chainId, assets, query: 'onlyIsAlive=true' })
    // console.log(basePools)

    // Set full pools data in cache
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

export default async function PoolsPage() {
  const { dehydratedState, initialPairs, initialPools } = await fetchData()

  console.log(initialPairs)

  return (
    <HydrationBoundary state={dehydratedState}>
      <Suspense fallback={<div className='flex h-[50vh] w-full items-center justify-center'>Loading pools...</div>}>
        <Pools initialPairs={initialPairs} initialPools={initialPools} />
      </Suspense>
    </HydrationBoundary>
  )
}
