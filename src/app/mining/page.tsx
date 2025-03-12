import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { headers } from 'next/headers'
import { Suspense } from 'react'
import { cookieToInitialState } from 'wagmi'

import { getQueryClient } from '@/lib/query-client'
import { serializeData } from '@/lib/serialization'
import { getSafeChainIdFromState } from '@/lib/serverSafeChain'
import { wagmiConfig } from '@/lib/wagmi'
import { fetchAssets } from '@/state/assets/queries'
import { fetchPools } from '@/state/pools/queries'

import ServerPoolsTable from './ServerPoolsTable'

// Set the revalidation time for ISR - cache will be invalidated after this time
export const revalidate = 60 // revalidate every 60 seconds

// Define consistent query keys - make sure these match what's used in hooks
const POOLS_QUERY_KEY = 'basePools'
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

    // Only keep assets that are needed for the initial pools display
    // This is more efficient than slicing arbitrarily
    const basePools = await fetchPools({ chainId, assets })
    console.log('Basic pools fetched server-side:', basePools.length)

    // Only store the first 10 pools in the query cache
    const initialPools = basePools.slice(0, 1)

    // Extract unique asset IDs from the initial pools
    const initialPoolAssetIds = new Set()
    initialPools.forEach(pool => {
      if (pool.token0) initialPoolAssetIds.add(pool.token0.address)
      if (pool.token1) initialPoolAssetIds.add(pool.token1.address)
      // Add any other relevant token references from your pool structure
    })

    // Filter assets to only include those used in initial pools
    const initialAssets = assets.filter(asset => initialPoolAssetIds.has(asset.address))
    console.log('Initial assets:', initialAssets.length)

    // Set only the necessary assets in the query cache
    queryClient.setQueryData([ASSETS_QUERY_KEY, chainId], initialAssets)

    // Set only the sliced pools data in cache
    queryClient.setQueryData([POOLS_QUERY_KEY, chainId, initialAssets], initialPools)

    return {
      dehydratedState: serializeData(dehydrate(queryClient)),
      initialPools,
    }
  } catch (error) {
    console.error('Error fetching data server-side:', error)
    return { dehydratedState: null, initialPools: [] }
  }
}

export default async function MiningPage({ searchParams }) {
  const { dehydratedState, initialPools } = await fetchData()

  // Get sort parameters from URL or use defaults
  const sortValue = searchParams?.sort || 'multiplier'
  const isDesc = searchParams?.isDesc !== 'false' // Default to true if not explicitly false

  // Create current sort object
  const currentSort = {
    label: 'Sort',
    value: sortValue,
    isDesc,
    width: '',
  }

  // Extract the critical content as plain HTML
  return (
    <>
      {/* Critical content rendered as static HTML - no JS dependencies */}
      <div className='flex flex-col gap-8'>
        <div className='flex flex-col gap-2'>
          <h1 className='text-4xl font-bold text-neutral-100 md:text-5xl'>Pre Mining</h1>
          <p className='max-w-3xl text-neutral-300'>
            Pair your tokens to provide liquidity. Stake the LP tokens to earn fees and participate in early mining.{' '}
            <a href='/docs' className='text-primary-500 hover:text-primary-400'>
              Learn More
            </a>
          </p>
        </div>
      </div>

      {/* Hydration boundary only for interactive elements */}
      <HydrationBoundary state={dehydratedState}>
        <div className='mt-8 flex flex-col gap-4'>
          <Suspense>
            <ServerPoolsTable
              pools={initialPools}
              currentSort={currentSort}
              currentPage={parseInt(searchParams?.page || '1', 10)}
            />
          </Suspense>
        </div>
      </HydrationBoundary>
    </>
  )
}
