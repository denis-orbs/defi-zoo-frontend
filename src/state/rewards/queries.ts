import { readContracts } from '@wagmi/core'
import { BigNumber } from 'bignumber.js'
import { Address } from 'viem'

import { CONTRACTS } from '@/config'
import { bribeAbi, veNFTAPIAbi } from '@/constant/abi'
import { fromWei } from '@/lib/utils'
import { Asset } from '@/state/assets'
import { Pool } from '@/state/pools'
import { VeNFT } from '@/state/veNFT'
import { wagmiConfig } from '@/wallets/rainbowkit'

import { PoolWithRewards } from './types'

export const fetchGetVeNFTRewards = async ({
  chainId,
  gauges,
  assets,
  veNft,
  batchSize = 256,
}: {
  chainId: number
  gauges: Pool[]
  assets: Asset[]
  veNft: VeNFT
  batchSize?: number
}): Promise<PoolWithRewards[]> => {
  const callsRewards = gauges.map(
    pool =>
      ({
        address: CONTRACTS.veNFTAPI[chainId],
        functionName: 'singlePairReward',
        abi: veNFTAPIAbi,
        args: [BigInt(veNft.id), pool.address] as const,
      }) as const,
  )

  // @ts-ignore - Ignore type checking for the contract calls
  const rewards = await readContracts(wagmiConfig, {
    contracts: callsRewards,
    batchSize,
    allowFailure: true,
  })

  const processRewards = gauges
    .map((gauge, index) => {
      const rewardArray = rewards?.[index]?.result
      if (!rewardArray) return null

      const result = {}
      let isFeeExist = false
      let isBribeExist = false

      // Process each reward in the array
      rewardArray.forEach((reward, idx) => {
        const { token: address, amount, decimals } = reward

        // Check if it's a fee or bribe
        if (idx < 2) {
          isFeeExist = isFeeExist || Number(amount) > 0
        } else {
          isBribeExist = isBribeExist || Number(amount) > 0
        }

        if (Number(amount) > 0) {
          if (!result[address]) {
            result[address] = {
              address,
              amount: fromWei(Number(amount), decimals),
              decimals,
            }
          } else {
            result[address].amount = result[address].amount.plus(fromWei(Number(amount), decimals))
          }
        }
      })

      return {
        ...gauge,
        rewards: Object.values(result),
        isFeeExist,
        isBribeExist,
      } as PoolWithRewards
    })
    .filter((pool): pool is PoolWithRewards => pool !== null && pool.rewards.length > 0)

  const processRewardsWithVotes = processRewards.map(pool => {
    // Initialize default votes
    let votes = {
      weight: new BigNumber(0),
      weightPercent: new BigNumber(0),
    }

    // Only process votes if they exist
    if (veNft.votes && veNft.votes.length > 0) {
      const found = veNft.votes.find(vote => vote.address.toLowerCase() === pool.address.toLowerCase())
      if (found) {
        votes = found
      }
    }

    // Process rewards and calculate total USD value
    let totalUsd = new BigNumber(0)
    const finalRewards = pool.rewards.map(reward => {
      const found = assets.find(asset => asset.address.toLowerCase() === reward.address.toLowerCase())
      console.log('found', found)
      if (found) {
        console.log('found reward', reward)
        totalUsd = totalUsd.plus(reward.amount.multipliedBy(found.price))
        return {
          ...reward,
          symbol: found.symbol,
        }
      }
      return reward
    })

    return {
      ...pool,
      rewards: finalRewards,
      totalUsd,
      votes,
    }
  })

  console.log('made it here', processRewardsWithVotes, processRewards, gauges)

  return processRewardsWithVotes
}

export const fetchBribeRewards = async ({ pool, veNft }: { pool: PoolWithRewards; veNft: VeNFT }) => {
  console.log('pool', pool)
  const bribeCalls = pool.rewards.map(
    reward =>
      ({
        address: pool.gauge.bribe,
        functionName: 'earned',
        abi: bribeAbi,
        args: [BigInt(veNft.id), reward.address],
      }) as const,
  )

  // @ts-ignore - Ignore type checking for the contract calls
  const response = await readContracts(wagmiConfig, {
    contracts: bribeCalls,
    batchSize: 256,
    allowFailure: true,
  })
  console.log('response', response)

  const bribeTokens = response
    .map(({ result }, index) => ({
      amount: new BigNumber(result?.toString() ?? 0),
      address: pool.rewards[index].address.toLowerCase(),
    }))
    .filter(({ amount }) => amount.gt(0))
    .map(({ address }) => address as Address)

  console.log('bribeTokens', bribeTokens)
  return bribeTokens
}

export const fetchFeeRewards = async ({ pool, veNft }: { pool: PoolWithRewards; veNft: VeNFT }) => {
  console.log('pool', pool)
  const feeCalls = pool.rewards.map(
    reward =>
      ({
        address: pool.gauge.fee,
        functionName: 'earned',
        abi: bribeAbi,
        args: [BigInt(veNft.id), reward.address],
      }) as const,
  )

  // @ts-ignore - Ignore type checking for the contract calls
  const response = await readContracts(wagmiConfig, {
    contracts: feeCalls,
    batchSize: 256,
    allowFailure: true,
  })

  console.log('response', response)
  const feeTokens = response
    .map(({ result }, index) => ({
      amount: new BigNumber(result?.toString() ?? 0),
      address: pool.rewards[index].address.toLowerCase(),
    }))
    .filter(({ amount }) => amount.gt(0))
    .map(({ address }) => address as Address)

  console.log('feeTokens', feeTokens)
  return feeTokens
}
