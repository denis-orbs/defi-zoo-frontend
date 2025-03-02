import { readContracts } from '@wagmi/core'
import { BigNumber } from 'bignumber.js'
import { Address } from 'viem'

import { CONTRACTS } from '@/config'
import { bribeAbi, veNFTAbi, veNFTAPIAbi } from '@/constant/abi'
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

// Define a type for the return value
type EpochCatchupResult = {
  needsCatchup: boolean
  affectedGauges: {
    address: Address
    name?: string
    type: 'bribe' | 'fee'
    epochsPassed: number
  }[]
}

export const checkNeedsEpochCatchup = async ({
  chainId,
  veNft,
  gauges,
}: {
  chainId: number
  veNft: VeNFT
  gauges: Pool[]
}): Promise<EpochCatchupResult> => {
  try {
    const matchingGauges = gauges.filter(gauge =>
      veNft.votes?.some(vote => vote.address.toLowerCase() === gauge.address.toLowerCase()),
    )

    const bribeGauges = matchingGauges.filter(gauge => gauge.gauge?.bribe)
    const feeGauges = matchingGauges.filter(gauge => gauge.gauge?.fee)

    if (matchingGauges.length === 0 || (bribeGauges.length === 0 && feeGauges.length === 0)) {
      return { needsCatchup: false, affectedGauges: [] }
    }

    // Create contract calls for all bribe and fee contracts
    const calls = []
    const contractInfos = []

    // Add calls for all bribe contracts
    bribeGauges.forEach(gauge => {
      if (gauge.gauge?.bribe) {
        calls.push({
          address: gauge.gauge.bribe,
          functionName: 'firstBribeTimestamp',
          abi: bribeAbi,
        } as const)

        contractInfos.push({
          address: gauge.address,
          name: gauge.symbol,
          type: 'bribe' as const,
          contractAddress: gauge.gauge.bribe,
        })
      }
    })

    // Add calls for all fee contracts
    feeGauges.forEach(gauge => {
      if (gauge.gauge?.fee) {
        calls.push({
          address: gauge.gauge.fee,
          functionName: 'firstBribeTimestamp',
          abi: bribeAbi,
        } as const)

        contractInfos.push({
          address: gauge.address,
          name: gauge.symbol,
          type: 'fee' as const,
          contractAddress: gauge.gauge.fee,
        })
      }
    })

    // Add call for veNFT first escrow point
    calls.push({
      address: CONTRACTS.veNFT[chainId],
      functionName: 'getFirstEscrowPoint',
      abi: veNFTAbi,
      args: [BigInt(veNft.id)] as const,
    } as const)

    // Skip if no calls to make
    if (calls.length === 0) {
      return { needsCatchup: false, affectedGauges: [] }
    }

    // Use readContracts for efficient multicall
    const results = await readContracts(
      wagmiConfig,
      // @ts-ignore
      {
        contracts: calls,
        allowFailure: true,
      },
    )

    // Get the current timestamp
    const currentTimestamp = Math.floor(Date.now() / 1000)
    const WEEK = 604800

    // Process veNFT escrow timestamp (last result)
    const lastResult = results[results.length - 1]
    let firstEscrowTimestamp = 0
    if (lastResult.status === 'success' && lastResult.result) {
      firstEscrowTimestamp = Number(lastResult.result[1]) // Second item in the tuple
    }

    // Process all bribe and fee timestamps and identify affected gauges
    const affectedGauges = []

    for (let i = 0; i < results.length - 1; i++) {
      if (results[i].status === 'success' && results[i].result) {
        const timestamp = Number(results[i].result)

        // Only consider non-zero timestamps
        if (timestamp > 0) {
          // Use the minimum of the contract timestamp and escrow timestamp
          // but only if escrow timestamp is non-zero
          const minTimestamp = firstEscrowTimestamp > 0 ? Math.min(timestamp, firstEscrowTimestamp) : timestamp

          const epochsPassed = Math.floor((currentTimestamp - minTimestamp) / WEEK)

          // Based on the contract code, exactly 50 epochs is the limit
          // But we'll only flag it if it's significantly over the limit to avoid false positives
          if (epochsPassed >= 50) {
            affectedGauges.push({
              ...contractInfos[i],
              epochsPassed,
            })
          }
        }
      }
    }

    return {
      needsCatchup: affectedGauges.length > 0,
      affectedGauges,
    }
  } catch (error) {
    console.error('Error checking if user needs epoch catchup:', error)
    return { needsCatchup: false, affectedGauges: [] }
  }
}
