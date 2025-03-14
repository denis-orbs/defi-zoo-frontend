import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { headers } from 'next/headers'
import { Suspense } from 'react'
import { cookieToInitialState } from 'wagmi'

import { getQueryClient } from '@/lib/query-client'
import { serializeData } from '@/lib/serialization'
import { getSafeChainIdFromState } from '@/lib/serverSafeChain'
import { wagmiConfig } from '@/lib/wagmi'
import { fetchCrowdsaleInfo, fetchCrowdsaleUserInfo } from '@/state/crowdsale/queries'
import { Crowdsale, CrowdsaleUserInfo } from '@/state/crowdsale/types'

import { ClientIdoWrapper } from './ClientIdoWrapper'

// Set the revalidation time for ISR - cache will be invalidated after this time
export const revalidate = 60 // revalidate every 60 seconds

// Define consistent query keys - make sure these match what's used in hooks
const CROWDSALE_INFO_QUERY_KEY = ['crowdsale', 'info']
const CROWDSALE_USER_INFO_QUERY_KEY = ['crowdsale', 'userInfo']

async function fetchData() {
  try {
    const queryClient = getQueryClient()

    // Get initial state from cookies to determine user's chain and account
    let wagmiState
    let account
    try {
      const headersList = headers()
      const cookie = headersList.get('cookie')
      wagmiState = cookieToInitialState(wagmiConfig, cookie)
      console.log('wagmiState', wagmiState)

      // Extract account from wagmiState connections
      if (wagmiState?.connections && wagmiState.current) {
        const connection = wagmiState.connections.get(wagmiState.current)
        account = connection?.accounts?.[0]
      }
    } catch (error) {
      console.warn('Could not parse wagmi state from cookies:', error)
    }

    // Get the chain ID safely, using wagmi state when available
    const chainId = getSafeChainIdFromState(wagmiState)
    console.log('Using chain ID for data fetching:', chainId)

    // Create a timeout promise that rejects after 2 seconds
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('SSR data fetching timeout')), 2000)
    })

    // Create the crowdsale info fetching promise
    const fetchCrowdsaleInfoPromise = queryClient.prefetchQuery({
      queryKey: [...CROWDSALE_INFO_QUERY_KEY, chainId],
      queryFn: () => fetchCrowdsaleInfo({ chainId }),
    })

    // Race the promises - whichever resolves/rejects first wins
    await Promise.race([fetchCrowdsaleInfoPromise, timeoutPromise])

    console.log('Account from wagmiState:', account)

    // Get the crowdsale info from the query cache
    const crowdsaleInfo = queryClient.getQueryData([...CROWDSALE_INFO_QUERY_KEY, chainId]) as Omit<Crowdsale, 'account'>

    // If we have an account, also fetch user-specific data
    if (account && crowdsaleInfo) {
      try {
        console.log('Fetching user data for account:', account)

        // Create the user info fetching promise
        const fetchUserInfoPromise = queryClient.prefetchQuery({
          queryKey: [...CROWDSALE_USER_INFO_QUERY_KEY, chainId, account],
          queryFn: () =>
            fetchCrowdsaleUserInfo({
              chainId,
              account,
              crowdsale: crowdsaleInfo,
            }),
        })

        // Try to fetch user data but don't let it block rendering if it fails
        await Promise.race([
          fetchUserInfoPromise,
          new Promise(resolve => {
            setTimeout(resolve, 1000)
          }),
        ])
      } catch (error) {
        console.warn('Error fetching user data on server:', error)
        // Continue without user data - it will be fetched on the client
      }
    }

    // Get user info if available
    const userInfo = account
      ? (queryClient.getQueryData([...CROWDSALE_USER_INFO_QUERY_KEY, chainId, account]) as CrowdsaleUserInfo)
      : undefined

    // Combine crowdsale info with user info to create the full Crowdsale object
    const initialData: Crowdsale | undefined = crowdsaleInfo
      ? {
          ...crowdsaleInfo,
          account: userInfo,
        }
      : undefined

    // Dehydrate the query cache to pass it to the client
    const dehydratedState = serializeData(dehydrate(queryClient))

    return { dehydratedState, initialData }
  } catch (error) {
    console.error('Error in fetchData:', error)
    // Return null to indicate we should skip hydration
    return { dehydratedState: null, initialData: undefined }
  }
}

export default async function IdoPage() {
  const { dehydratedState, initialData } = await fetchData()

  // If we couldn't get data on the server, just render the client component directly
  if (!dehydratedState) {
    return (
      <div className='mx-auto max-w-4xl px-4 py-8'>
        <ClientIdoWrapper />
      </div>
    )
  }

  return (
    <div className='mx-auto max-w-4xl px-4 py-8'>
      <HydrationBoundary state={dehydratedState}>
        <Suspense fallback={<div className='animate-pulse text-center text-neutral-400'>Loading IDO details...</div>}>
          <ClientIdoWrapper initialData={initialData} />
        </Suspense>
      </HydrationBoundary>
    </div>
  )
}
