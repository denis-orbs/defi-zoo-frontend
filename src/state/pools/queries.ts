import { readContracts } from '@wagmi/core'
import { Address } from 'viem'

import { CONTRACTS, serviceUrls } from '@/config'
import { pairAPIAbi } from '@/constant/abi'
import { ichiVaultAbi } from '@/constant/abi/fusion'
import { Asset } from '@/state/assets'
import { wagmiConfig } from '@/wallets/rainbowkit'

import { Pool } from './types'

export async function fetchPools({ chainId, assets }: { chainId: number; assets: Asset[] }): Promise<Pool[]> {
  const response = await fetch(`${serviceUrls[chainId].backend}/tracking/pools`)
  if (!response.ok) {
    throw new Error('Failed to fetch pools, Network response was not ok')
  }
  const pools = await response.json()
  const combinedPools = pools?.map(pool => {
    const token0 = assets.find(asset => asset.address.toLowerCase() === pool.token0.address.toLowerCase())
    const token1 = assets.find(asset => asset.address.toLowerCase() === pool.token1.address.toLowerCase())
    return {
      ...pool,
      token0: { ...token0, ...pool.token0 },
      token1: { ...token1, ...pool.token1 },
    }
  })
  return combinedPools
}

export async function fetchUserPoolData({
  chainId,
  address,
  pools,
}: {
  chainId: number
  address: string
  pools: Pool[]
}) {
  // Get basic user pool info
  const pairCalls = pools.map(
    pool =>
      ({
        address: CONTRACTS.pairAPI[chainId] as Address,
        abi: pairAPIAbi,
        functionName: 'getPair',
        args: [pool.address, address],
      }) as const,
  )

  // @ts-ignore - Ignore type checking for the contract calls
  const pairInfos = await readContracts(wagmiConfig, {
    contracts: pairCalls,
  })

  // Get ICHI specific data
  const ichiPools = pools.filter(pool => pool.type === 'ICHI')
  const ichiCalls = ichiPools.map(
    pool =>
      ({
        address: pool.address as Address,
        abi: ichiVaultAbi,
        functionName: 'allowToken0',
        args: [],
      }) as const,
  )

  // @ts-ignore - Ignore type checking for the contract calls
  const allowed0 = await readContracts(wagmiConfig, {
    contracts: ichiCalls,
  })

  // Combine ICHI allowed data
  let ichiIndex = 0
  const poolsWithAllowed = pools.map(pool => {
    const isIchi = pool.type === 'ICHI'
    const deposit = !isIchi ? null : allowed0[ichiIndex]?.result ? pool.token0 : pool.token1
    if (isIchi) ichiIndex++
    return {
      ...pool,
      allowed: deposit,
    }
  })

  // Combine user data with pools
  return poolsWithAllowed.map((pool, i) => {
    const userInfo = pairInfos[i]?.result
    if (!userInfo) return pool

    return {
      ...pool,
      account: {
        walletBalance: userInfo.account_lp_balance,
        gaugeBalance: userInfo.account_gauge_balance,
        totalLp: userInfo.account_lp_balance + userInfo.account_gauge_balance,
        gaugeEarned: userInfo.account_gauge_earned,
        token0claimable: userInfo.claimable0,
        token1claimable: userInfo.claimable1,
      },
    }
  })
}
