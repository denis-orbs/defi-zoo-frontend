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

type ContractResult<T> = {
  error?: Error
  result?: T
  status: 'success' | 'failure'
}

// Add this type definition at the top with other types
type RewardItem = {
  token: Address
  amount: bigint
  decimals: number
  isFee: boolean
}

// Helper function to process contract calls in chunks
const processContractCalls = async <T>(
  calls: any[],
  batchSize = 500,
  chunkSize = 1000,
  delayMs = 250,
): Promise<ContractResult<T>[]> => {
  const chunks = Array.from({ length: Math.ceil(calls.length / chunkSize) }, (_, i) =>
    calls.slice(i * chunkSize, (i + 1) * chunkSize),
  )

  let allResults: ContractResult<T>[] = []

  for (const chunk of chunks) {
    if (allResults.length > 0) {
      await new Promise<void>(resolve => {
        setTimeout(resolve, delayMs)
      })
    }

    const results = await readContracts(
      wagmiConfig,
      // @ts-ignore
      {
        contracts: chunk,
        batchSize,
        allowFailure: true,
      },
    )

    // Cast the results to the expected type
    const typedResults = results.map(result => {
      if ('error' in result) {
        return {
          error: result.error,
          status: 'failure' as const,
        } as ContractResult<T>
      }
      return {
        result: result.result as T,
        status: 'success' as const,
      } as ContractResult<T>
    })

    allResults = [...allResults, ...typedResults]
  }

  return allResults
}

export const fetchGetVeNFTRewards = async ({
  chainId,
  gauges,
  assets,
  veNft,
  isAllRewards = false,
}: {
  chainId: number
  gauges: Pool[]
  assets: Asset[]
  veNft: VeNFT
  isAllRewards?: boolean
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
  const batchSize = isAllRewards ? 350 : 120
  const chunkSize = isAllRewards ? 1000 : 500
  const delayMs = isAllRewards ? 250 : 500
  const rewards = await processContractCalls<RewardItem[]>(callsRewards, batchSize, chunkSize, delayMs)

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

        // First two rewards are fees, rest are bribes/incentives
        const isFee = idx < 2

        // Check if it's a fee or bribe based on position
        if (isFee) {
          isFeeExist = isFeeExist || Number(amount) > 0
        } else {
          isBribeExist = isBribeExist || Number(amount) > 0
        }

        if (Number(amount) > 0) {
          const key = `${address}-${isFee ? 'fee' : 'incentive'}`
          if (!result[key]) {
            result[key] = {
              address,
              amount: fromWei(Number(amount), decimals),
              decimals,
              isFee,
            }
          } else {
            result[key].amount = result[key].amount.plus(fromWei(Number(amount), decimals))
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
      if (found) {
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

  return processRewardsWithVotes
}

export const fetchBribeRewards = async ({ pool, veNft }: { pool: PoolWithRewards; veNft: VeNFT }) => {
  const bribeCalls = pool.rewards.map(
    reward =>
      ({
        address: pool.gauge.bribe,
        functionName: 'earned',
        abi: bribeAbi,
        args: [BigInt(veNft.id), reward.address],
      }) as const,
  )

  const response = await processContractCalls(bribeCalls)

  const bribeTokens = response
    .map(({ result }, index) => ({
      amount: new BigNumber(result?.toString() ?? 0),
      address: pool.rewards[index].address.toLowerCase(),
    }))
    .filter(({ amount }) => amount.gt(0))
    .map(({ address }) => address as Address)

  return bribeTokens
}

export const fetchFeeRewards = async ({ pool, veNft }: { pool: PoolWithRewards; veNft: VeNFT }) => {
  const feeCalls = pool.rewards.map(
    reward =>
      ({
        address: pool.gauge.fee,
        functionName: 'earned',
        abi: bribeAbi,
        args: [BigInt(veNft.id), reward.address],
      }) as const,
  )

  const response = await processContractCalls(feeCalls)

  const feeTokens = response
    .map(({ result }, index) => ({
      amount: new BigNumber(result?.toString() ?? 0),
      address: pool.rewards[index].address.toLowerCase(),
    }))
    .filter(({ amount }) => amount.gt(0))
    .map(({ address }) => address as Address)

  return feeTokens
}
