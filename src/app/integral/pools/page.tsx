import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { Suspense } from 'react'
import { tac } from 'viem/chains'

import { getNewQueryClient } from '@/lib/query-client'
import { serializeData } from '@/lib/serialization'
import { enrichIntegralPoolsData, fetchIntegralPools } from '@/state/integral/pools/queries'

import ClientPoolsWrapper from './ClientPoolsWrapper'

// Force dynamic to ensure fresh data
export const dynamic = 'force-dynamic'

// Metadata for the page
export const metadata = {
  title: 'Integral Pools | TAC',
  description: 'Browse and manage Algebra Integral liquidity pools',
}

async function fetchPoolsData() {
  const queryClient = getNewQueryClient()

  // For now, we're using TAC chain directly
  // In the future, this should check the user's chain from cookies
  const chainId = tac.id

  try {
    // Fetch pools from GraphQL
    const pools = await fetchIntegralPools({ chainId })

    if (!pools) {
      throw new Error('Failed to fetch Integral pools')
    }

    // Enrich pools with APR and other data
    const enrichedPools = await enrichIntegralPoolsData({
      pools,
      chainId,
    })

    // Set cache data
    queryClient.setQueryData(['integralPools', chainId, undefined], enrichedPools)

    const dehydratedState = serializeData(dehydrate(queryClient))

    return {
      dehydratedState,
      initialPools: enrichedPools,
      chainId,
    }
  } catch (error) {
    console.error('Error fetching Integral pools data:', error)
    // Return empty data to avoid breaking the page
    return {
      dehydratedState: null,
      initialPools: [],
      chainId,
    }
  }
}

// Loading skeleton component
function PoolsLoadingSkeleton() {
  return (
    <div className='mx-auto w-full max-w-7xl p-4 lg:p-6'>
      <div className='mb-6 flex items-center justify-between'>
        <div className='h-8 w-48 animate-pulse rounded-lg bg-neutral-800' />
        <div className='h-10 w-32 animate-pulse rounded-lg bg-neutral-800' />
      </div>

      <div className='rounded-xl bg-neutral-900/50 p-4'>
        <div className='mb-4 flex gap-2'>
          <div className='h-10 w-64 animate-pulse rounded-lg bg-neutral-800' />
          <div className='h-10 w-32 animate-pulse rounded-lg bg-neutral-800' />
        </div>

        <div className='space-y-2'>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className='h-16 animate-pulse rounded-lg bg-neutral-800' />
          ))}
        </div>
      </div>
    </div>
  )
}

export default async function IntegralPoolsPage() {
  const { dehydratedState, initialPools } = await fetchPoolsData()

  // If we couldn't get data on the server, just render the client component directly
  if (!dehydratedState) {
    return <ClientPoolsWrapper initialPools={[]} />
  }

  return (
    <HydrationBoundary state={dehydratedState}>
      <Suspense fallback={<PoolsLoadingSkeleton />}>
        <ClientPoolsWrapper initialPools={initialPools} />
      </Suspense>
    </HydrationBoundary>
  )
}
