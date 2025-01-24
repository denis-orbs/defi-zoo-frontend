import { readContract } from '@wagmi/core'
import BigNumber from 'bignumber.js'
import dayjs from 'dayjs'
import { Address } from 'viem'

import { CONTRACTS } from '@/config'
import { veNFTAPIAbi, veTHEAbi } from '@/constant/abi'
import { fromWei } from '@/lib/utils'
import { wagmiConfig } from '@/wallets/rainbowkit'

import { VeNFT, VotingAccountInfo } from './types'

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

  return veNFTInfos
    .map(veNFT => {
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
    .filter(
      veNFT =>
        // TODO: Add additional validation checks here if needed
        !(veNFT.amount.isZero() && veNFT.rebase_amount.isZero()),
    )
}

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
    abi: veTHEAbi,
    functionName: 'getPastTotalSupply',
    args: [BigInt(timestamp)],
  })

  return new BigNumber(fromWei(totalVotingPower.toString()))
}
