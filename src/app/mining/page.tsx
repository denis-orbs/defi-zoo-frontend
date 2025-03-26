// import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
// import { headers } from 'next/headers'
// import { Suspense } from 'react'
// import { cookieToInitialState } from 'wagmi'

// import ClientPoolsDataWrapper from './ClientPoolsDataWrapper'
import PreCountdown from '@/app/mining/PreCountdown'
// import { getNewQueryClient } from '@/lib/query-client'
// import { serializeData } from '@/lib/serialization'
// import { getSafeChainIdFromState } from '@/lib/serverSafeChain'
// import { wagmiConfig } from '@/lib/wagmi'
// import { fetchAssets } from '@/state/assets/queries'
// import { fetchPools } from '@/state/pools/queries'

// Set the revalidation time for ISR - cache will be invalidated after this time
export const revalidate = 60 // revalidate every 60 seconds

// Define consistent query keys - make sure these match what's used in hooks
// const POOLS_QUERY_KEY = 'basePools'
// const ASSETS_QUERY_KEY = 'baseAssets'

// async function fetchData() {
//   try {
//     const queryClient = getNewQueryClient()

//     // Get initial state from cookies to determine user's chain
//     let wagmiState
//     try {
//       const headersList = headers()
//       wagmiState = cookieToInitialState(wagmiConfig, headersList.get('cookie'))
//     } catch (error) {
//       console.warn('Could not parse wagmi state from cookies:', error)
//     }

//     // Get the chain ID safely, using wagmi state when available
//     const chainId = getSafeChainIdFromState(wagmiState)

//     // First fetch assets for token images
//     const assets = await fetchAssets({ chainId })

//     // Directly set the assets in the query cache
//     queryClient.setQueryData([ASSETS_QUERY_KEY, chainId], assets)

//     // Now fetch pools with the assets included
//     const basePools = await fetchPools({ chainId, assets })

//     // Set full pools data in cache
//     queryClient.setQueryData([POOLS_QUERY_KEY, chainId, assets], basePools)

//     // Return only first 10 pools for initial render to improve performance
//     // Client will have access to full data via query cache
//     return {
//       dehydratedState: serializeData(dehydrate(queryClient)),
//       initialPools: basePools,
//     }
//   } catch (error) {
//     console.error('Error fetching data server-side:', error)
//     return { dehydratedState: null, initialPools: [] }
//   }
// }

export default async function MiningPage() {
  // Eventually we will pass in searchParams here and grab the corret data from the server
  // const { dehydratedState } = await fetchData()

  return (
    <>
      {/* Hydration boundary only for interactive elements */}
      {/* <HydrationBoundary state={dehydratedState}> */}
      <div className='mt-8 flex flex-col gap-4'>
        {/* <Suspense fallback={<div className='animate-pulse'>Loading pools...</div>}>
            <ClientPoolsDataWrapper initialPools={initialPools} />
          </Suspense> */}
        <PreCountdown />
      </div>
      {/* </HydrationBoundary> */}
    </>
  )
}
