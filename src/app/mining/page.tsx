import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query'
import { getAccount } from 'wagmi/actions'

import { getActiveChainId } from '@/config'
import { serializeData } from '@/lib/serialization'
import { wagmiConfig } from '@/lib/wagmi'
import { fetchAssets, fetchUserAssets, fetchUserNativeBalance } from '@/state/assets/queries'
import { enrichPoolsWithGaugeData, fetchPools, fetchUserPoolData } from '@/state/pools/queries'
import { enrichPoolsWithPreMiningData, fetchUserPreMiningData } from '@/state/preMining/queries'

import Pools from './pools'

// Fetch data on the server
async function fetchPreMiningData() {
  // Create a server-side query client
  const queryClient = new QueryClient()

  // Get the current chain ID
  const chainId = getActiveChainId()

  // Get the user's address from Wagmi's state in cookies
  const account = getAccount(wagmiConfig)
  const walletAddress = account.address

  // First fetch assets
  const assets = await fetchAssets({ chainId })

  // Cache the assets data using the correct query keys
  queryClient.setQueryData(['baseAssets', chainId], assets)
  queryClient.setQueryData(['verifiedAssets', chainId, assets.length], assets)

  // Enrich with user-specific asset data if we have an address
  if (walletAddress) {
    // Fetch user balances
    const userAssets = await fetchUserAssets({ assets, account: walletAddress })
    const nativeBalance = await fetchUserNativeBalance({ chainId, assets, account: walletAddress })

    // Cache user-specific asset data
    queryClient.setQueryData(['userBalances', chainId, walletAddress], [nativeBalance, ...userAssets])
  }

  // Then fetch pools using the assets
  const pools = await fetchPools({ chainId, assets })

  // Enrich with gauge data
  const enrichedPools = await enrichPoolsWithGaugeData(pools, assets)

  // If we have a user address, enrich with user-specific pool data
  if (walletAddress) {
    const userPools = await fetchUserPoolData({
      chainId,
      address: walletAddress,
      pools: enrichedPools,
      assets,
    })

    // Cache the user-specific pool data
    queryClient.setQueryData(['pools', chainId, 'user', walletAddress, enrichedPools], userPools)
    queryClient.setQueryData(['pools'], userPools)
  } else {
    // Cache the pools data without user-specific info
    queryClient.setQueryData(['pools'], enrichedPools)
  }

  // Prefetch pre-mining data
  const preMiningPools = await enrichPoolsWithPreMiningData({
    chainId,
    pools: enrichedPools || [],
  })

  // If we have a user address, enrich with user-specific pre-mining data
  if (walletAddress) {
    const userPreMiningPools = await fetchUserPreMiningData({
      chainId,
      address: walletAddress,
      pools: preMiningPools,
    })

    // Cache with user-specific data
    queryClient.setQueryData(['preMiningPools', chainId, walletAddress], userPreMiningPools)
    queryClient.setQueryData(['preMiningPools', chainId], userPreMiningPools)
  } else {
    // Cache without user-specific data
    queryClient.setQueryData(['preMiningPools', chainId], preMiningPools)
  }

  // Dehydrate the query client to send to the client
  const dehydratedState = dehydrate(queryClient)

  return {
    dehydratedState: serializeData(dehydratedState),
  }
}

export default async function MiningPage() {
  const { dehydratedState } = await fetchPreMiningData()

  return (
    <main className='desktop-bg flex min-h-screen flex-col'>
      <section className='layout'>
        <HydrationBoundary state={dehydratedState}>
          <Pools />
        </HydrationBoundary>
      </section>
    </main>
  )
}
