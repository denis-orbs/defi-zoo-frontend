import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { headers } from 'next/headers'
import { Suspense } from 'react'
import { cookieToInitialState } from 'wagmi'

import { CHAIN_POOL_LIMIT_THRESHOLD } from '@/config/chains'
import { getNewQueryClient } from '@/lib/query-client'
import { serializeData } from '@/lib/serialization'
import { getSafeChainIdFromState } from '@/lib/serverSafeChain'
import { wagmiConfig } from '@/lib/wagmi'
import { fetchAssets } from '@/state/assets/queries'
import { fetchPairs } from '@/state/pairs/queries'
import { fetchPools } from '@/state/pools/queries'

import ClientPoolsDataWrapper from './ClientPoolsDataWrapper'

// Need force dynamic due to cookies
export const dynamic = 'force-dynamic'

// Define consistent query keys - make sure these match what's used in hooks
const POOLS_QUERY_KEY = 'basePools'
const ASSETS_QUERY_KEY = 'baseAssets'
const PAIRS_QUERY_KEY = 'basePairs'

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

  try {
    // Fetch assets first as it's needed for other calls
    const assets = await fetchAssets({ chainId })
    if (!assets) {
      throw new Error('Failed to fetch assets')
    }
    queryClient.setQueryData([ASSETS_QUERY_KEY, chainId], assets)

    // Fetch pairs and pools concurrently and independently
    const [pairsResult, poolsResult] = await Promise.allSettled([
      fetchPairs({ chainId, assets, query: 'limit=12&sortBy=tvlUSD' }),
      fetchPools({ chainId, assets, query: CHAIN_POOL_LIMIT_THRESHOLD[chainId] }),
    ])

    const pairs: any[] = pairsResult.status === 'fulfilled' ? pairsResult.value : []
    const basePools: any[] = poolsResult.status === 'fulfilled' ? poolsResult.value : []

    // Set cache data
    queryClient.setQueryData([PAIRS_QUERY_KEY, chainId], pairs)
    queryClient.setQueryData([POOLS_QUERY_KEY, chainId, assets], basePools)

    const dehydratedState = serializeData(dehydrate(queryClient))

    return { dehydratedState, pairs, basePools }
  } catch (error) {
    console.error('Error fetching pool data:', error)
    // Return minimal dehydrated state if possible
    const dehydratedState = serializeData(dehydrate(queryClient))
    return { dehydratedState, pairs: [], basePools: [] }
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
