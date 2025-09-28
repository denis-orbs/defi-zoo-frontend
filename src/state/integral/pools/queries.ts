/* eslint-disable import/no-cycle */
import { ApolloQueryResult } from '@apollo/client'
import { Address } from 'viem'

import { INTEGRAL_API_ENDPOINTS } from '@/config/integral/constants'
import { infoClient } from '@/graphql/clients'
import { fetchAssets } from '@/state/assets/queries'

import { POOL_FEE_DATA_QUERY, POOLS_LIST_QUERY, SINGLE_POOL_QUERY } from '../graphql/queries'
import { brandPool, IntegralPool, IntegralPoolAPR, IntegralPoolBase, IntegralPoolListItem } from '../types'
import { enrichTokenWithLogo } from '../utils'

// Simple in-memory APR caches (5-minute TTL)
let aprCache: { data: Record<string, IntegralPoolAPR>; expiry: number } | null = null
let farmingAprCache: { data: Record<string, number>; expiry: number } | null = null

// Fetch APR data from external API (with cache)
async function fetchPoolAPRData(): Promise<Record<string, IntegralPoolAPR>> {
  try {
    const now = Date.now()
    if (aprCache && aprCache.expiry > now) {
      return aprCache.data
    }
    const [maxAprResponse, avgAprResponse] = await Promise.all([
      fetch(INTEGRAL_API_ENDPOINTS.APR.POOLS_MAX),
      fetch(INTEGRAL_API_ENDPOINTS.APR.POOLS_AVG),
    ])

    if (!maxAprResponse.ok || !avgAprResponse.ok) {
      console.warn('Failed to fetch APR data')
      return {}
    }

    const [maxAprData, avgAprData] = await Promise.all([maxAprResponse.json(), avgAprResponse.json()])

    const aprMap: Record<string, IntegralPoolAPR> = {}

    // Combine max and avg APR data
    Object.keys(maxAprData).forEach(poolId => {
      aprMap[poolId.toLowerCase()] = {
        poolId: poolId as Address,
        maxApr: Number(maxAprData[poolId]) || 0,
        avgApr: Number(avgAprData[poolId]) || 0,
      }
    })

    aprCache = { data: aprMap, expiry: now + 5 * 60 * 1000 }
    return aprMap
  } catch (error) {
    console.error('Error fetching APR data:', error)
    return {}
  }
}

// Fetch farming APR data (with cache)
async function fetchFarmingAPRData(): Promise<Record<string, number>> {
  try {
    const now = Date.now()
    if (farmingAprCache && farmingAprCache.expiry > now) {
      return farmingAprCache.data
    }
    const response = await fetch(INTEGRAL_API_ENDPOINTS.APR.ETERNAL_FARMINGS)

    if (!response.ok) {
      console.warn('Failed to fetch farming APR data')
      return {}
    }

    const data = (await response.json()) || {}
    farmingAprCache = { data, expiry: now + 5 * 60 * 1000 }
    return data
  } catch (error) {
    console.error('Error fetching farming APR data:', error)
    return {}
  }
}

// Fetch native token price for USD conversions
// async function fetchNativePrice(chainId: number): Promise<number> {
//   try {
//     const client = integralInfoClient[chainId]
//     if (!client) {
//       console.warn('No GraphQL client for chain:', chainId)
//       return 0
//     }

//     const result: ApolloQueryResult<any> = await client.query({
//       query: NATIVE_PRICE_QUERY,
//       fetchPolicy: 'network-only',
//     })

//     return Number(result.data?.bundles?.[0]?.maticPriceUSD || 0)
//   } catch (error) {
//     console.error('Error fetching native price:', error)
//     return 0
//   }
// }

// Fetch all Integral pools
export async function fetchIntegralPools({ chainId }: { chainId: number }): Promise<IntegralPool[]> {
  try {
    const client = infoClient[chainId]
    if (!client) {
      console.warn('No GraphQL client for chain:', chainId)
      return []
    }

    // Fetch assets for token logos
    const assets = await fetchAssets({ chainId })

    const result: ApolloQueryResult<any> = await client.query({
      query: POOLS_LIST_QUERY,
      fetchPolicy: 'network-only',
    })

    if (!result.data?.pools) {
      return []
    }
    const assetAddresses = new Set(assets.map(asset => asset.address.toLowerCase()))

    const filteredPools = result.data.pools.filter((pool: IntegralPoolBase) => {
      const token0Exists = assetAddresses.has(pool.token0.id.toLowerCase())
      const token1Exists = assetAddresses.has(pool.token1.id.toLowerCase())
      return token0Exists && token1Exists
    })

    // Brand pools with integral type and enrich tokens
    const pools: IntegralPool[] = filteredPools.map((pool: IntegralPoolBase) =>
      brandPool({
        ...pool,
        token0: enrichTokenWithLogo(pool.token0, assets),
        token1: enrichTokenWithLogo(pool.token1, assets),
      }),
    )

    return pools
  } catch (error) {
    console.error('Error fetching Integral pools:', error)
    return []
  }
}

// Fetch single pool by ID
export async function fetchIntegralPool({
  chainId,
  poolId,
}: {
  chainId: number
  poolId: Address
}): Promise<IntegralPool | null> {
  try {
    const client = infoClient[chainId]
    if (!client) {
      console.warn('No GraphQL client for chain:', chainId)
      return null
    }

    // Fetch assets for token logos
    const assets = await fetchAssets({ chainId })

    const result: ApolloQueryResult<any> = await client.query({
      query: SINGLE_POOL_QUERY,
      variables: { poolId: poolId.toLowerCase() },
      fetchPolicy: 'network-only',
    })

    if (!result.data?.pool) {
      return null
    }

    return brandPool({
      ...result.data.pool,
      token0: enrichTokenWithLogo(result.data.pool.token0, assets),
      token1: enrichTokenWithLogo(result.data.pool.token1, assets),
    })
  } catch (error) {
    console.error('Error fetching Integral pool:', error)
    return null
  }
}

// Fetch pool fee data for charts
export async function fetchIntegralPoolFeeData({
  chainId,
  poolId,
}: {
  chainId: number
  poolId: Address
}): Promise<{ date: number; feesUSD: number }[]> {
  try {
    const client = infoClient[chainId]
    if (!client) {
      console.warn('No GraphQL client for chain:', chainId)
      return []
    }

    const result: ApolloQueryResult<any> = await client.query({
      query: POOL_FEE_DATA_QUERY,
      variables: { poolId: poolId.toLowerCase() },
      fetchPolicy: 'network-only',
    })

    if (!result.data?.poolDayDatas) {
      return []
    }

    return result.data.poolDayDatas.map((data: any) => ({
      date: Number(data.date) * 1000, // Convert to milliseconds
      feesUSD: Number(data.feesUSD),
    }))
  } catch (error) {
    console.error('Error fetching pool fee data:', error)
    return []
  }
}

// Format pools for display in table
export async function formatIntegralPoolsForDisplay({
  pools,
  // eslint-disable-next-line unused-imports/no-unused-vars
  chainId,
  userPositions = [],
}: {
  pools: IntegralPool[]
  chainId: number
  userPositions?: any[]
}): Promise<IntegralPoolListItem[]> {
  // Fetch APR and farming data in parallel
  const [aprData, farmingAprData] = await Promise.all([fetchPoolAPRData(), fetchFarmingAPRData()])

  // Format pools for display
  const formattedPools: IntegralPoolListItem[] = pools.map(pool => {
    const poolId = pool.id.toLowerCase() as Address

    // Get current pool day data
    const currentPoolData = (pool as any).poolDayData?.[0]
    const lastDate = currentPoolData ? currentPoolData.date * 1000 : 0
    const currentDate = new Date().getTime()

    // Check if data is from last 24 hours
    const timeDifference = currentDate - lastDate
    const msIn24Hours = 24 * 60 * 60 * 1000
    const isRecent = timeDifference <= msIn24Hours

    // Get APR data
    const poolApr = aprData[poolId] || { maxApr: 0, avgApr: 0 }
    const farmApr = farmingAprData[poolId] || 0

    // Check if user has position in this pool
    const isMyPool = userPositions.some(position => position.pool.toLowerCase() === poolId)

    return {
      id: pool.id,
      pair: {
        token0: pool.token0,
        token1: pool.token1,
      },
      fee: Number(pool.fee) / 10000, // Convert to percentage
      tvlUSD: Number(pool.totalValueLockedUSD),
      volume24USD: isRecent ? Number(currentPoolData?.volumeUSD || 0) : 0,
      fees24USD: isRecent ? Number(currentPoolData?.feesUSD || 0) : 0,
      poolMaxApr: poolApr.maxApr,
      poolAvgApr: poolApr.avgApr,
      avgApr: poolApr.avgApr + farmApr,
      farmApr: farmApr > 0 ? farmApr : undefined,
      isMyPool,
      hasActiveFarming: farmApr > 0,
      deployer: pool.deployer?.toLowerCase(),
    }
  })

  // Sort by TVL by default
  formattedPools.sort((a, b) => b.tvlUSD - a.tvlUSD)

  return formattedPools
}

// Enrich pools with additional data
export async function enrichIntegralPoolsData({
  pools,
  chainId,
  account,
}: {
  pools: IntegralPool[]
  chainId: number
  account?: Address
}): Promise<IntegralPoolListItem[]> {
  try {
    // If user is connected, fetch their positions
    let userPositions: any[] = []
    if (account) {
      // This will be implemented when we add position hooks
      userPositions = []
    }

    // Format pools with all enrichment data
    const enrichedPools = await formatIntegralPoolsForDisplay({
      pools,
      chainId,
      userPositions,
    })

    return enrichedPools
  } catch (error) {
    console.error('Error enriching pools data:', error)
    // Return basic formatted data as fallback
    return pools.map(pool => ({
      id: pool.id,
      pair: {
        token0: pool.token0,
        token1: pool.token1,
      },
      fee: Number(pool.fee) / 10000,
      tvlUSD: Number(pool.totalValueLockedUSD),
      volume24USD: 0,
      fees24USD: 0,
      poolMaxApr: 0,
      poolAvgApr: 0,
      avgApr: 0,
      isMyPool: false,
      hasActiveFarming: false,
    }))
  }
}
