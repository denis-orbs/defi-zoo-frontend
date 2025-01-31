import BigNumber from 'bignumber.js'
import { Address } from 'viem'

export interface PairVote {
  address: Address
  weight: BigNumber
  weightPercent: BigNumber
}

export interface VeNFT {
  decimals?: number
  voted: boolean
  votedCurrentEpoch: boolean
  attachments?: string
  id: number
  amount: BigNumber
  voting_amount: BigNumber
  rebase_amount: BigNumber
  lockEnd: number
  vote_ts: number
  votes: PairVote[]
  expire: number
  isPermanent: boolean
  delegatee?: Address
  diffDates: string
}

export interface VotingAccountInfo {
  voted: boolean
  votingPower: BigNumber
  epochVotes: BigNumber
  nextEpochVotes: BigNumber
  voteTs: string
  votes: PairVote[]
}
