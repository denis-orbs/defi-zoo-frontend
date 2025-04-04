import { readContracts } from '@wagmi/core'
import { BigNumber } from 'bignumber.js'
import { Address } from 'viem'

import { CONTRACTS } from '@/config'
import { bribeAbi, veNFTAbi, veNFTAPIAbi } from '@/constant/abi'
import { fromWei } from '@/lib/utils'
import { wagmiConfig } from '@/lib/wagmi'
import { Asset } from '@/state/assets'
import { Pool } from '@/state/pools'
import { VeNFT } from '@/state/veNFT'

import { EpochCatchupResult, PoolWithRewards, Reward } from './types'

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

export const checkNeedsEpochCatchup = async ({
  chainId,
  veNft,
  gauges,
  assets,
}: {
  chainId: number
  veNft: VeNFT
  gauges: Pool[]
  assets: Asset[]
}): Promise<EpochCatchupResult> => {
  try {
    // First check if the veNFT itself is older than 50 epochs
    const currentTimestamp = Math.floor(Date.now() / 1000)
    const WEEK = 604800

    // Get veNFT first escrow point
    const veNftResult = await readContracts(wagmiConfig, {
      // @ts-ignore
      contracts: [
        {
          address: CONTRACTS.veNFT[chainId],
          functionName: 'getFirstEscrowPoint',
          abi: veNFTAbi,
          args: [BigInt(veNft.id)] as const,
        } as const,
      ],
      allowFailure: true,
    })

    let firstEscrowTimestamp = 0
    if (veNftResult[0].status === 'success' && veNftResult[0].result) {
      firstEscrowTimestamp = Number(veNftResult[0].result[1]) // Second item in the tuple
    }

    // Check if veNFT is older than 50 epochs
    let nftIsOld = false
    if (firstEscrowTimestamp > 0) {
      const epochsPassed = Math.floor((currentTimestamp - firstEscrowTimestamp) / WEEK)
      nftIsOld = epochsPassed >= 50

      // If veNFT is newer than 50 epochs, no catchup needed
      if (!nftIsOld) {
        return { needsCatchup: false, nftIsOld: false, affectedGauges: [] }
      }
    }

    // Find gauges where the user has votes
    const matchingGauges = gauges.filter(gauge =>
      veNft.votes?.some(vote => vote.address.toLowerCase() === gauge.address.toLowerCase() && Number(vote.weight) > 0),
    )

    if (matchingGauges.length === 0) {
      return { needsCatchup: false, nftIsOld, affectedGauges: [] }
    }

    // First, get all pools with rewards to check which ones already have visible rewards
    const poolsWithRewards = await fetchGetVeNFTRewards({
      chainId,
      gauges: matchingGauges,
      assets,
      veNft,
      isAllRewards: true,
    })

    // Create a map of gauge addresses to their rewards status
    const gaugeRewardsMap = new Map<string, boolean>()
    poolsWithRewards.forEach(pool => {
      // If the pool has visible rewards, mark it as not needing catchup
      gaugeRewardsMap.set(pool.address.toLowerCase(), pool.rewards.length > 0 && pool.totalUsd.gt(0))
    })

    // Create contract calls for all bribe and fee contracts of voted gauges
    const calls = []
    const contractInfos = []

    // Add calls for all bribe contracts
    matchingGauges.forEach(gauge => {
      // Skip gauges that already have visible rewards
      if (gaugeRewardsMap.get(gauge.address.toLowerCase())) {
        return
      }

      if (gauge.gauge?.bribe) {
        calls.push({
          address: gauge.gauge.bribe,
          functionName: 'firstBribeTimestamp',
          abi: bribeAbi,
        } as const)

        contractInfos.push({
          gauge,
          type: 'bribe' as const,
        })
      }
    })

    // Add calls for all fee contracts
    matchingGauges.forEach(gauge => {
      // Skip gauges that already have visible rewards
      if (gaugeRewardsMap.get(gauge.address.toLowerCase())) {
        return
      }

      if (gauge.gauge?.fee) {
        calls.push({
          address: gauge.gauge.fee,
          functionName: 'firstBribeTimestamp',
          abi: bribeAbi,
        } as const)

        contractInfos.push({
          gauge,
          type: 'fee' as const,
        })
      }
    })

    // Skip if no calls to make
    if (calls.length === 0) {
      return { needsCatchup: false, nftIsOld, affectedGauges: [] }
    }

    const results = await readContracts(
      wagmiConfig,
      // @ts-ignore
      {
        contracts: calls,
        allowFailure: true,
      },
    )

    // Process all bribe and fee timestamps and identify affected gauges
    const tempAffectedGauges = []

    for (let i = 0; i < results.length; i++) {
      if (results[i].status === 'success' && results[i].result) {
        const timestamp = Number(results[i].result)

        // Only consider non-zero timestamps
        if (timestamp > 0) {
          // Use the minimum of the contract timestamp and escrow timestamp
          // but only if escrow timestamp is non-zero
          const minTimestamp = firstEscrowTimestamp > 0 ? Math.min(timestamp, firstEscrowTimestamp) : timestamp

          const epochsPassed = Math.floor((currentTimestamp - minTimestamp) / WEEK)

          // Only flag gauges that have passed the 50 epoch threshold
          if (epochsPassed >= 50) {
            tempAffectedGauges.push({
              ...contractInfos[i],
              epochsPassed,
            })
          }
        }
      }
    }

    // Merge gauges with the same address
    const gaugeMap = new Map()

    tempAffectedGauges.forEach(item => {
      const key = item.gauge.address.toLowerCase()

      if (!gaugeMap.has(key)) {
        gaugeMap.set(key, {
          gauge: item.gauge,
          types: [item.type],
          epochsPassed: item.epochsPassed,
        })
      } else {
        const existing = gaugeMap.get(key)
        if (!existing.types.includes(item.type)) {
          existing.types.push(item.type)
        }
        // Keep the highest epoch count
        existing.epochsPassed = Math.max(existing.epochsPassed, item.epochsPassed)
      }
    })

    // Convert the merged gauges back to the expected format with PoolWithRewards structure
    const affectedGauges = Array.from(gaugeMap.values()).map(item => {
      // Create mock rewards from bribes and fees
      const mockRewards: Reward[] = []

      // Add bribe tokens if this gauge has bribes
      if (item.types.includes('bribe') && item.gauge.gauge?.bribes?.bribe) {
        item.gauge.gauge.bribes.bribe.forEach(bribe => {
          mockRewards.push({
            address: bribe.address as Address,
            amount: new BigNumber(0),
            decimals: bribe.decimals,
            symbol: bribe.symbol,
          })
        })
      }

      // Add fee tokens if this gauge has fees
      if (item.types.includes('fee') && item.gauge.gauge?.bribes?.fee) {
        item.gauge.gauge.bribes.fee.forEach(fee => {
          mockRewards.push({
            address: fee.address as Address,
            amount: new BigNumber(0),
            decimals: fee.decimals,
            symbol: fee.symbol,
          })
        })
      }

      // Create a PoolWithRewards object
      return {
        ...item.gauge,
        rewards: mockRewards,
        totalUsd: new BigNumber(0),
        votes: {
          weight: new BigNumber(0),
          weightPercent: new BigNumber(0),
        },
        type: item.types[0] as 'bribe' | 'fee',
        epochsPassed: item.epochsPassed,
        typeNote: item.types.length > 1 ? `${item.types.join(' & ')}` : undefined,
      } as PoolWithRewards & {
        type: 'bribe' | 'fee'
        epochsPassed: number
        typeNote?: string
      }
    })

    // Only return needsCatchup true if we have affected gauges
    return {
      needsCatchup: affectedGauges.length > 0,
      nftIsOld,
      affectedGauges,
    }
  } catch (error) {
    console.error('Error checking if user needs epoch catchup:', error)
    return { needsCatchup: false, nftIsOld: false, affectedGauges: [] }
  }
}
