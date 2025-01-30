import BigNumber from 'bignumber.js'

import { Pool } from '@/state/pools'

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

export interface AutoVoter {
  address: string
  chainId: number
  nextEpochVotes: BigNumber
  name: string
  votes: Vote[]
  votingPower: BigNumber
  voteApr: BigNumber
  pool: Pool
}
