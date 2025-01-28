import BigNumber from 'bignumber.js'

export interface Vote {
  address: string
  weight: BigNumber
  weightPercent: number
  _id: string
}

export interface Manager {
  address: string
  chainId: number
  analyticsId: string
  createdAt: string
  epochVotes: BigNumber
  logo: string
  nextEpochVotes: BigNumber
  title: string
  updatedAt: string
  voteTs: number
  voted: boolean
  votedCurrentEpoch: boolean
  votes: Vote[]
  votingPower: BigNumber
  voteApr: BigNumber
}
