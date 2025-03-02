import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query'
import { cache } from 'react'
import { Address } from 'viem'
import { getAccount } from 'wagmi/actions'

import { getActiveChainId } from '@/config'
import { serializeData } from '@/lib/serialization'
import { wagmiConfig } from '@/lib/wagmi'
import { fetchAssets, fetchUserAssets, fetchUserNativeBalance } from '@/state/assets/queries'
import { enrichPoolsWithGaugeData, fetchPools, fetchUserPoolData } from '@/state/pools/queries'
import { enrichPoolsWithPreMiningData, fetchUserPreMiningData } from '@/state/preMining/queries'

import Pools from './pools'

// Add Next.js caching directives
export const dynamic = 'force-dynamic' // Use dynamic rendering for user-specific data
export const revalidate = 300 // Cache for 5 minutes

// Cache base data using React's cache() function
const getBaseData = cache(async (chainId: number) => {
  // Fetch assets
  const assets = await fetchAssets({ chainId })

  // Fetch and enrich pools in parallel with assets
  const pools = await fetchPools({ chainId, assets })
  const enrichedPools = await enrichPoolsWithGaugeData(pools, assets)

  // Prefetch pre-mining data
  const preMiningPools = await enrichPoolsWithPreMiningData({
    chainId,
    pools: enrichedPools || [],
  })

  return { assets, enrichedPools, preMiningPools }
})

// Cache user data per user address
const getUserData = cache(async (chainId: number, walletAddress: Address, baseData: any) => {
  const { assets, enrichedPools, preMiningPools } = baseData

  if (!walletAddress) return null

  // Fetch user data in parallel
  const [userAssets, nativeBalance, userPools, userPreMiningPools] = await Promise.all([
    fetchUserAssets({ assets, account: walletAddress }),
    fetchUserNativeBalance({ chainId, assets, account: walletAddress }),
    fetchUserPoolData({
      chainId,
      address: walletAddress,
      pools: enrichedPools,
      assets,
    }),
    fetchUserPreMiningData({
      chainId,
      address: walletAddress,
      pools: preMiningPools,
    }),
  ])

  return { userAssets, nativeBalance, userPools, userPreMiningPools }
})

async function fetchPreMiningData() {
  // Create a server-side query client
  const queryClient = new QueryClient()

  // Get the current chain ID
  const chainId = getActiveChainId()

  // Get the user's address from Wagmi's state in cookies
  const account = getAccount(wagmiConfig)
  const walletAddress = account.address

  // Fetch base data (can be cached across users)
  const baseData = await getBaseData(chainId)
  const { assets, enrichedPools, preMiningPools } = baseData

  // Cache the assets data
  queryClient.setQueryData(['baseAssets', chainId], assets)
  queryClient.setQueryData(['verifiedAssets', chainId, assets.length], assets)

  // Cache base pool data
  queryClient.setQueryData(['pools', chainId], enrichedPools)
  queryClient.setQueryData(['preMiningPools', chainId], preMiningPools)

  // Fetch user-specific data if needed
  if (walletAddress) {
    const userData = await getUserData(chainId, walletAddress, baseData)

    if (userData) {
      const { userAssets, nativeBalance, userPools, userPreMiningPools } = userData

      // Cache user-specific data
      queryClient.setQueryData(['userBalances', chainId, walletAddress], [nativeBalance, ...userAssets])
      queryClient.setQueryData(['pools', chainId, 'user', walletAddress, enrichedPools.length], userPools)
      queryClient.setQueryData(['pools'], userPools)
      queryClient.setQueryData(['preMiningPools', chainId, walletAddress], userPreMiningPools)
      queryClient.setQueryData(['preMiningPools', chainId], userPreMiningPools)
    }
  } else {
    queryClient.setQueryData(['pools'], enrichedPools)
  }

  return {
    dehydratedState: serializeData(dehydrate(queryClient)),
  }
}

// This is the page component that Next.js renders
export default async function MiningPage() {
  // Pre-fetch all data at the top level - this ensures the data is ready
  // when the page is served, giving instant SSR without loading states
  const { dehydratedState } = await fetchPreMiningData()

  return (
    <HydrationBoundary state={dehydratedState}>
      <Pools />
    </HydrationBoundary>
  )
}
