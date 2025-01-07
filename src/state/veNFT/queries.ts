import { readContract } from '@wagmi/core'
import BigNumber from 'bignumber.js'
import dayjs from 'dayjs'
import { Address } from 'viem'

import { CONTRACTS } from '@/config'
import { veNFTAPIAbi } from '@/constant/abi'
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

  return veNFTInfos.map(veNFT => {
    const { votes, vote_ts, voted, id, amount, voting_amount, rebase_amount, lockEnd } = veNFT
    const totalWeight = votes.reduce((sum, current) => sum + current.weight, 0n)
    const votedWeek = Math.floor(Number(vote_ts) / (86400 * 7))
    const currentWeek = Math.floor(new Date().getTime() / (86400 * 7 * 1000))
    const votedCurrentEpoch = votedWeek === currentWeek && voted
    const diff = dayjs.unix(Number(lockEnd)).diff(dayjs(), 'days')

    return {
      voted,
      votedCurrentEpoch,
      id: Number(id),
      amount: fromWei(amount),
      voting_amount: fromWei(voting_amount),
      rebase_amount: fromWei(rebase_amount),
      lockEnd: Number(lockEnd),
      vote_ts: Number(vote_ts),
      votes: votes.map(ele => ({
        address: ele.pair,
        weight: fromWei(ele.weight),
        weightPercent:
          totalWeight > 0
            ? new BigNumber(ele.weight.toString()).div(totalWeight.toString()).times(100)
            : new BigNumber(0),
      })),
      expire: diff,
    }
  })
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
