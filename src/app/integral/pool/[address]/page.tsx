import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { Suspense } from 'react'
import { Address } from 'viem'
import { getChainId } from 'wagmi/actions'

import { getNewQueryClient } from '@/lib/query-client'
import { serializeData } from '@/lib/serialization'
import { wagmiConfig } from '@/lib/wagmi'
import { fetchIntegralPool } from '@/state/integral/pools/queries'

import ClientPoolDetailWrapper from './ClientPoolDetailWrapper'

// Force dynamic to ensure fresh data
export const dynamic = 'force-dynamic'

// Generate metadata for the page
export async function generateMetadata() {
  return {
    title: 'Pool Details | Integral',
    description: 'View pool details and manage positions',
  }
}

async function fetchPoolData(poolId: Address) {
  const queryClient = getNewQueryClient()
  const chainId = getChainId(wagmiConfig)

  try {
    // Fetch pool data from GraphQL
    const pool = await fetchIntegralPool({ chainId, poolId })

    if (!pool) {
      console.warn('Pool not found:', poolId)
      return {
        dehydratedState: null,
        pool: null,
      }
    }

    // Set cache data
    queryClient.setQueryData(['integralPool', chainId, poolId], pool)

    const dehydratedState = serializeData(dehydrate(queryClient))

    return {
      dehydratedState,
      pool,
    }
  } catch (error) {
    console.error('Error fetching pool data:', error)
    return {
      dehydratedState: null,
      pool: null,
    }
  }
}

// Loading skeleton component
function PoolLoadingSkeleton() {
  return (
    <div className='mx-auto w-full max-w-7xl p-4 lg:p-6'>
      <div className='mb-6 h-12 w-64 animate-pulse rounded-lg bg-neutral-800' />

      <div className='grid grid-cols-1 gap-6 lg:grid-cols-3'>
        <div className='lg:col-span-2'>
          <div className='space-y-4'>
            <div className='h-64 animate-pulse rounded-lg bg-neutral-800' />
            <div className='h-48 animate-pulse rounded-lg bg-neutral-800' />
          </div>
        </div>

        <div className='space-y-4'>
          <div className='h-96 animate-pulse rounded-lg bg-neutral-800' />
        </div>
      </div>
    </div>
  )
}

// Pool not found component
function PoolNotFound({ poolId }: { poolId: Address }) {
  return (
    <div className='mx-auto w-full max-w-7xl p-4 lg:p-6'>
      <div className='flex h-96 items-center justify-center'>
        <div className='text-center'>
          <h2 className='text-2xl font-bold text-neutral-200'>Pool Not Found</h2>
          <p className='mt-2 text-neutral-400'>The pool with address {poolId} could not be found.</p>
          <a
            href='/integral/pools'
            className='mt-4 inline-block rounded-lg bg-primary-600 px-4 py-2 text-white hover:bg-primary-700'
          >
            Back to Pools
          </a>
        </div>
      </div>
    </div>
  )
}

export default async function IntegralPoolPage({ params }: { params: { address: string } }) {
  const poolId = params.address as Address
  const { dehydratedState, pool } = await fetchPoolData(poolId)

  // If pool not found, show error
  if (!pool) {
    return <PoolNotFound poolId={poolId} />
  }

  // If we couldn't get data on the server, just render the client component directly
  if (!dehydratedState) {
    return <ClientPoolDetailWrapper poolId={poolId} initialPool={null} />
  }

  return (
    <HydrationBoundary state={dehydratedState}>
      <Suspense fallback={<PoolLoadingSkeleton />}>
        <ClientPoolDetailWrapper poolId={poolId} initialPool={pool} />
      </Suspense>
    </HydrationBoundary>
  )
}
