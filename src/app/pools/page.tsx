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

// Define consistent query keys - make sure these match what's used in hooks
const POOLS_QUERY_KEY = 'basePools'
const ASSETS_QUERY_KEY = 'baseAssets'
const PAIRS_QUERY_KEY = 'pairs'

// Create a separate component for the data fetching part
async function fetchPoolsData() {
  const queryClient = getNewQueryClient()

  // Get initial state from cookies to determine user's chain
  let wagmiState = null
  try {
    const headersList = headers()
    const cookieString = headersList.get('cookie')
    if (cookieString) {
      wagmiState = cookieToInitialState(wagmiConfig, cookieString)
    }
  } catch (error) {
    console.warn('Could not parse wagmi state from cookies:', error)
  }

  // Get the chain ID safely, using wagmi state when available
  const chainId = getSafeChainIdFromState(wagmiState)

  try {
    // Fetch assets first as it's needed for other calls
    const assets = await fetchAssets({ chainId })
    if (!assets) {
      throw new Error('Failed to fetch assets')
    }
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
  } catch (error) {
    console.error('Error fetching pool data:', error)
    // Return empty data to avoid breaking the page
    return {
      dehydratedState: serializeData(dehydrate(queryClient)),
      pairs: [],
      basePools: [],
    }
  }
}
export default async function PoolsPage() {
  const { dehydratedState, pairs, basePools } = await fetchPoolsData()

  // If we couldn't get data on the server, just render the client component directly
  if (!dehydratedState) {
    return <ClientPoolsDataWrapper />
  }

  return (
    <HydrationBoundary state={dehydratedState}>
      <Suspense>
        <ClientPoolsDataWrapper initialPairs={pairs} initialPools={basePools} />
      </Suspense>
    </HydrationBoundary>
  )
}
