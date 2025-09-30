import { readContract } from '@wagmi/core'
import BigNumber from 'bignumber.js'
import dayjs from 'dayjs'
import { Address } from 'viem'

import { CONTRACTS, serviceUrls } from '@/config'
import { veNFTAbi, veNFTAPIAbi } from '@/constant/abi'
import { fromWei } from '@/lib/utils'
import { wagmiConfig } from '@/lib/wagmi'

import { VeNFT, VotingAccountInfo } from './types'

/**
 * Response type from the deadVe tracking endpoint
 * @property tokenId - The ID of the veNFT
 * @property chainId - The chain ID where the veNFT exists
 * @property alive - Whether the veNFT is still active
 */
type DeadVeResponse = Array<{
  tokenId: number
  chainId: number
  alive: boolean
}>

/**
 * Fetches all veNFTs owned by an address and checks their validity
 *
 * This function performs several operations:
 * 1. Fetches raw veNFT data from the contract
 * 2. Transforms the data into a more usable format
 * 3. Checks the dead/alive status of each NFT via the tracking API
 * 4. For alive NFTs with zero amounts, triggers a background check
 *
 * @param chainId - The ID of the blockchain network
 * @param account - The address to fetch veNFTs for
 * @returns An array of valid veNFTs with their current status
 */
export const fetchVeNFTsFromAddress = async ({
  chainId,
  account,
}: {
  chainId: number
  account: Address
}): Promise<VeNFT[]> => {
  const veNFTAPIAddress = CONTRACTS.veNFTAPI[chainId]
  const veNFTInfos = await readContract(wagmiConfig, {
    address: veNFTAPIAddress,
    abi: veNFTAPIAbi,
    functionName: 'getNFTFromAddress',
    args: [account],
  })

  // First, transform the data and get all NFT IDs
  const transformedNFTs = veNFTInfos.map(veNFT => {
    const { votes, vote_ts, voted, id, amount, voting_amount, rebase_amount, lockEnd, delegatee } = veNFT
    const totalWeight = votes.reduce((sum, current) => sum + current.weight, 0n)
    const votedWeek = Math.floor(Number(vote_ts) / (86400 * 7))
    const currentWeek = Math.floor(new Date().getTime() / (86400 * 7 * 1000))
    const votedCurrentEpoch = votedWeek === currentWeek && voted
    const diff = dayjs.unix(Number(lockEnd)).diff(dayjs(), 'days')
    const isPermanent = amount === voting_amount

    return {
      voted,
      votedCurrentEpoch,
      id: Number(id),
      amount: new BigNumber(fromWei(amount)),
      voting_amount: new BigNumber(fromWei(voting_amount)),
      rebase_amount: new BigNumber(fromWei(rebase_amount)),
      lockEnd: Number(lockEnd),
      vote_ts: Number(vote_ts),
      isPermanent,
      delegatee,
      votes: votes.map(ele => ({
        address: ele.pair as Address,
        weight: new BigNumber(fromWei(ele.weight)),
        weightPercent:
          totalWeight > 0
            ? new BigNumber(ele.weight.toString()).div(totalWeight.toString()).times(100)
            : new BigNumber(0),
      })),
      expire: diff,
      diffDates: diff > 0 ? `Expires in ${diff} days` : `Expired ${diff * -1} days ago`,
    }
  })

  // Get all NFT IDs
  const nftIds = transformedNFTs.map(nft => nft.id)

  // Skip dead veNFT check if there are no NFTs
  if (nftIds.length === 0) {
    return transformedNFTs
  }

  // Check for dead veNFTs
  const deadVeResponse = await fetch(`${serviceUrls[chainId].backend}/tracking/deadVe?ids=${nftIds.join(',')}`)
  const deadVeData = (await deadVeResponse.json()) as DeadVeResponse

  // Convert array response to a map for easier lookup
  const deadVeMap = deadVeData.reduce(
    (acc, item) => {
      acc[item.tokenId] = item.alive
      return acc
    },
    {} as Record<number, boolean>,
  )

  // Filter based on API alive status and trigger background checks if needed
  const potentiallyDeadIds: number[] = []
  const filteredNFTs = transformedNFTs.filter(veNFT => {
    // Only check for potentially dead NFTs if the NFT is marked as alive
    if (deadVeMap[veNFT.id] === true && veNFT.amount.isZero() && veNFT.rebase_amount.isZero()) {
      potentiallyDeadIds.push(veNFT.id)
    }

    return deadVeMap[veNFT.id]
  })

  // If we have potentially dead NFTs, trigger background check
  if (potentiallyDeadIds.length > 0) {
    fetch(`${serviceUrls[chainId].backend}/tracking/deadVe/check?ids=${potentiallyDeadIds.join(',')}`).catch(error =>
      console.error('Error triggering background check:', error),
    )
  }

  return filteredNFTs
}

/**
 * Fetches voting account information for a given address
 *
 * Returns detailed information about an account's voting power and vote allocations,
 * including current epoch votes and next epoch votes.
 *
 * @param chainId - The ID of the blockchain network
 * @param account - The address to fetch voting info for
 * @returns Voting account information including power and vote allocations
 */
export const fetchUserVotingAccountInfo = async ({
  chainId,
  account,
}: {
  chainId: number
  account: Address
}): Promise<VotingAccountInfo> => {
  const veNFTAPIAddress = CONTRACTS.veNFTAPI[chainId]
  const votesInfos = await readContract(wagmiConfig, {
    address: veNFTAPIAddress,
    abi: veNFTAPIAbi,
    functionName: 'getVotesFromAddress',
    args: [account],
  })

  const totalVotes = votesInfos.votes.reduce((sum, current) => sum.plus(current.weight.toString()), new BigNumber(0))

  return {
    votingPower: fromWei(votesInfos.votingPower.toString()),
    epochVotes: fromWei(votesInfos.epochVotes.toString()),
    nextEpochVotes: fromWei(votesInfos.nextEpochVotes.toString()),
    voteTs: votesInfos.voteTs.toString(),
    voted: votesInfos.voted && votesInfos.votes.length > 0,
    votes: votesInfos.votes.map(item => ({
      address: item.pair,
      weight: fromWei(item.weight.toString()),
      weightPercent: totalVotes.isZero()
        ? new BigNumber(0)
        : new BigNumber(item.weight.toString()).div(totalVotes).times(100),
    })),
  }
}

/**
 * Fetches the total voting power at a specific timestamp
 *
 * @param chainId - The ID of the blockchain network
 * @param timestamp - Unix timestamp to check voting power at
 * @returns The total voting power as a BigNumber
 */
export const fetchTotalVotingPower = async ({
  chainId,
  timestamp,
}: {
  chainId: number
  timestamp: number
}): Promise<BigNumber> => {
  const veNFTAddress = CONTRACTS.veNFT[chainId]
  const totalVotingPower = await readContract(wagmiConfig, {
    address: veNFTAddress,
    abi: veNFTAbi,
    functionName: 'getPastTotalSupply',
    args: [BigInt(timestamp)],
  })

  return new BigNumber(fromWei(totalVotingPower.toString()))
}

export const fetchTotalNftsMinted = async ({ chainId }: { chainId: number }): Promise<BigNumber> => {
  const veNFTAddress = CONTRACTS.veNFT[chainId]
  const totalNftsMinted = await readContract(wagmiConfig, {
    address: veNFTAddress,
    abi: veNFTAbi,
    functionName: 'totalNftsMinted',
    args: [],
  })
  return new BigNumber(totalNftsMinted.toString())
}
