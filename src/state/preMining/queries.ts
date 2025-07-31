import { readContracts } from '@wagmi/core'
import BigNumber from 'bignumber.js'
import { Address, formatUnits } from 'viem'

import { CONTRACTS, PROTOCOL_TOKEN } from '@/config'
import { preMiningAbi } from '@/constant/abi'
import { wagmiConfig } from '@/lib/wagmi'
import { Pool } from '@/state/pools/types'

import { PreMiningPool } from './types'

/**
 * Enriches base pools with pre-mining specific data
 */
export async function enrichPoolsWithPreMiningData({
  chainId,
  pools,
}: {
  chainId: number
  pools: Pool[]
}): Promise<PreMiningPool[]> {
  try {
    // First get the pool length and global info
    const poolLengthResult = await readContracts(wagmiConfig, {
      contracts:
        // @ts-ignore
        [
          {
            address: CONTRACTS.preMining[chainId],
            abi: preMiningAbi,
            functionName: 'poolLength',
          },
          {
            address: CONTRACTS.preMining[chainId],
            abi: preMiningAbi,
            functionName: 'startTime',
          },
          {
            address: CONTRACTS.preMining[chainId],
            abi: preMiningAbi,
            functionName: 'endTime',
          },
          {
            address: CONTRACTS.preMining[chainId],
            abi: preMiningAbi,
            functionName: 'harvestEnable',
          },
          {
            address: CONTRACTS.preMining[chainId],
            abi: preMiningAbi,
            functionName: 'rewardPerSecond',
          },
          {
            address: CONTRACTS.preMining[chainId],
            abi: preMiningAbi,
            functionName: 'totalAllocPoint',
          },
        ],
    })

    if (poolLengthResult[0]?.status !== 'success') {
      console.error('Failed to fetch pool length', poolLengthResult)
      return []
    }

    const poolLength = Number(poolLengthResult[0].result)
    const startTime = Number(poolLengthResult[1].result)
    const endTime = Number(poolLengthResult[2].result)
    const harvestEnabled = Boolean(poolLengthResult[3].result)
    const rewardsPerSecond = Number(poolLengthResult[4].result)
    const totalAllocPoint = Number(poolLengthResult[5].result)
    // Then fetch all pool info
    const poolInfoContracts = Array.from({ length: poolLength }, (_, i) => ({
      address: CONTRACTS.preMining[chainId],
      abi: preMiningAbi,
      functionName: 'poolInfo',
      args: [i],
    }))

    const poolInfoResults = await readContracts(wagmiConfig, {
      contracts: poolInfoContracts,
    })

    // Only return pools that have matching stake tokens in the pre-mining contract
    return poolInfoResults
      .map((result, pid) => {
        if (result.status !== 'success') return null

        const [stakeToken, allocPoint, totalStaked, lastRewardTime, accRewardPerShare, depositFeeBP] =
          result.result as unknown as [Address, bigint, bigint, bigint, bigint, number]

        const matchingPool = pools.find(pool => pool.address.toLowerCase() === stakeToken.toLowerCase())

        // If no matching pool, this isn't a pre-mining pool we care about
        if (!matchingPool) return null

        // We found a match! Combine the pool data with the pre-mining data
        return {
          ...matchingPool,
          pid,
          stakeToken,
          allocPoint,
          lastRewardTime,
          accRewardPerShare,
          depositFeeBP,
          totalAllocPoint: new BigNumber(totalAllocPoint),
          rewardsPerSecond: new BigNumber(rewardsPerSecond),
          totalStaked: new BigNumber(totalStaked.toString()),
          rewardToken: PROTOCOL_TOKEN[chainId],
          startTime,
          endTime,
          harvestEnabled,
          token0: {
            ...matchingPool.token0,
          },
          token1: {
            ...matchingPool.token1,
          },
          // Initialize account with required properties if it exists
          account: matchingPool.account
            ? {
                ...matchingPool.account,
                stakedBalance: new BigNumber(0),
                earnings: new BigNumber(0),
                stakedUsd: new BigNumber(0),
              }
            : undefined,
        } as PreMiningPool
      })
      .filter((pool): pool is PreMiningPool => pool !== null)
  } catch (error) {
    console.error('Error enriching pools with pre-mining data:', error)
    return []
  }
}

/**
 * Fetches user-specific data for pre-mining pools
 */
export async function fetchUserPreMiningData({
  chainId,
  address,
  pools,
}: {
  chainId: number
  address: Address
  pools: PreMiningPool[]
}): Promise<PreMiningPool[]> {
  try {
    const contracts = pools
      .map(pool => [
        // Get user info (staked balance, etc)
        {
          address: CONTRACTS.preMining[chainId],
          abi: preMiningAbi,
          functionName: 'userInfo',
          args: [pool.pid, address],
        },
        // Get pending rewards
        {
          address: CONTRACTS.preMining[chainId],
          abi: preMiningAbi,
          functionName: 'pendingRewards',
          args: [pool.pid, address],
        },
      ])
      .flat()

    const results = await readContracts(wagmiConfig, {
      contracts,
    })

    return pools.map((pool, i) => {
      const userInfo = results[i * 2]
      const pendingRewards = results[i * 2 + 1]

      if (userInfo?.status !== 'success' || pendingRewards?.status !== 'success') {
        return pool
      }

      const userInfoResult = userInfo.result as unknown as [bigint, bigint, bigint] // [amount, rewardDebt, pendingReward]
      const pendingRewardsResult = pendingRewards.result as unknown as bigint

      return {
        ...pool,
        account: {
          ...pool.account,
          stakedBalance: new BigNumber(userInfoResult[0].toString()),
          earnings: new BigNumber(pendingRewardsResult.toString()),
          stakedUsd: new BigNumber(userInfoResult[0].toString()).times(pool.lpPrice || 0),
        },
      }
    })
  } catch (error) {
    console.error('Error fetching user pre-mining data:', error)
    return pools
  }
}

export async function fetchUserTotalPendingRewards({
  chainId,
  address,
  pools,
}: {
  chainId: number
  address: Address
  pools: PreMiningPool[]
}): Promise<string> {
  try {
    const contracts = pools.map(pool => ({
      address: CONTRACTS.preMining[chainId],
      abi: preMiningAbi,
      functionName: 'pendingRewards',
      args: [pool.pid, address],
    }))

    // @ts-ignore
    const results = await readContracts(wagmiConfig, {
      contracts,
    })

    const totalPendingRewards = results.reduce((acc, result) => {
      if (result.status !== 'success' || typeof result.result !== 'bigint') return acc
      return acc + result.result
    }, 0n)

    const protocolToken = PROTOCOL_TOKEN[chainId]

    const formattedTotalPendingRewards = formatUnits(totalPendingRewards, protocolToken?.decimals)

    return formattedTotalPendingRewards
  } catch (error) {
    console.error('Error fetching user total pending rewards:', error)
    return '0'
  }
}
