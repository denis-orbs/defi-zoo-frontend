import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { headers } from 'next/headers'
import { cookieToInitialState } from 'wagmi'

import { getQueryClient } from '@/lib/query-client'
import { serializeData } from '@/lib/serialization'
import { getSafeChainIdFromState } from '@/lib/serverSafeChain'
import { wagmiConfig } from '@/lib/wagmi'
import { fetchAssets } from '@/state/assets/queries'
import { fetchPools, fetchVerifiedPools } from '@/state/pools/queries'

import Pools from './pools'

// Set the revalidation time for ISR - cache will be invalidated after this time
export const revalidate = 60 // revalidate every 60 seconds

// Define consistent query keys - make sure these match what's used in hooks
const POOLS_QUERY_KEY = 'basePools'
const VERIFIED_POOLS_QUERY_KEY = 'verifiedPools'
const ASSETS_QUERY_KEY = 'baseAssets'

async function fetchData() {
  try {
    const queryClient = getQueryClient()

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
    console.log('Using chain ID for data fetching:', chainId)

    // First fetch assets for token images
    console.log('Fetching assets server-side')
    const assets = await fetchAssets({ chainId })
    console.log('Assets fetched server-side:', assets.length)

    // Directly set the assets in the query cache
    queryClient.setQueryData([ASSETS_QUERY_KEY, chainId], assets)

    // Now fetch pools with the assets included
    console.log('Fetching pools server-side')
    const basePools = await fetchPools({ chainId, assets })
    console.log('Basic pools fetched server-side:', basePools.length)

    queryClient.setQueryData([POOLS_QUERY_KEY, chainId, assets], basePools)

    // Add the verification step server-side
    console.log('Verifying pools server-side')
    const verifiedPools = await fetchVerifiedPools({
      chainId,
      basePools,
    })
    console.log('Verified pools server-side:', verifiedPools.length)

    // Set the verified pools in the query cache
    queryClient.setQueryData([VERIFIED_POOLS_QUERY_KEY, chainId, basePools.length], verifiedPools)

    // Return the properly dehydrated state
    return {
      dehydratedState: serializeData(dehydrate(queryClient)),
      initialPools: verifiedPools, // Pass verified pools directly as props as a fallback
    }
  } catch (error) {
    console.error('Error fetching data server-side:', error)
    return { dehydratedState: null, initialPools: [] }
  }
}

export default async function MiningPage() {
  const { dehydratedState, initialPools } = await fetchData()

  return (
    <HydrationBoundary state={dehydratedState}>
      <Pools initialPools={initialPools} />
    </HydrationBoundary>
  )
}
