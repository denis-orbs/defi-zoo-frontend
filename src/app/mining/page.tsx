import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { headers } from 'next/headers'
import { cookieToInitialState } from 'wagmi'

import { Paragraph, TextHeading } from '@/components/typography'
import { getQueryClient } from '@/lib/query-client'
import { serializeData } from '@/lib/serialization'
import { getSafeChainIdFromState } from '@/lib/serverSafeChain'
import { wagmiConfig } from '@/lib/wagmi'
import { fetchAssets } from '@/state/assets/queries'
import { fetchPools } from '@/state/pools/queries'

import Pools from './pools'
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

    // Directly set the assets in the query cache
    queryClient.setQueryData([ASSETS_QUERY_KEY, chainId], assets)

    // Now fetch pools with the assets included
    console.log('Fetching pools server-side')
    const basePools = await fetchPools({ chainId, assets })
    console.log('Basic pools fetched server-side:', basePools.length)

    // Set pools in cache
    queryClient.setQueryData([POOLS_QUERY_KEY, chainId, assets], basePools)

    // Return the properly dehydrated state with base pools
    return {
      dehydratedState: serializeData(dehydrate(queryClient)),
      initialPools: basePools,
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
  const page = parseInt(searchParams?.page || '1', 10)

  // Create current sort object that matches SortOption type
  const currentSort = {
    label: 'Sort', // Adding the required label property
    value: sortValue,
    isDesc,
    width: '', // Adding width property if required
  }

  // Server-side rendered content
  const serverContent = (
    <div className='flex flex-col gap-8'>
      <div className='flex flex-col gap-2'>
        <h1 className='text-4xl font-bold text-neutral-100 md:text-5xl'>Pre Mining</h1>
        <Paragraph className='max-w-3xl text-neutral-300'>
          Pair your tokens to provide liquidity. Stake the LP tokens to earn fees and participate in early mining.{' '}
          <a href='/docs' target='_blank' rel='noopener noreferrer' className='text-primary-500 hover:text-primary-400'>
            Learn More
          </a>
        </Paragraph>
      </div>

      <div className='flex flex-col gap-4'>
        <div className='flex items-center justify-between'>
          <TextHeading className='text-xl'>Active Pools</TextHeading>
          {/* <div className='flex w-full items-center gap-2 lg:w-auto'>
            <Selection
              className='flex-1 lg:w-[250px]'
              data={[
                {
                  label: 'Pools',
                  active: true,
                  onClickHandler: () => {},
                },
                {
                  label: 'My Positions',
                  active: false,
                  onClickHandler: () => {},
                },
              ]}
              isFull
            />
          </div> */}
        </div>

        <ServerPoolsTable pools={initialPools} currentSort={currentSort} currentPage={page} />
      </div>
    </div>
  )

  // For client-side hydration
  return (
    <HydrationBoundary state={dehydratedState}>
      {/* Show server-rendered content first */}
      {serverContent}

      {/* Client component will take over after hydration */}
      <div className='hidden'>
        <Pools initialPools={initialPools} />
      </div>
    </HydrationBoundary>
  )
}
