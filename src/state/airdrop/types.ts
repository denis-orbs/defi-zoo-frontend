import { BigNumber } from 'bignumber.js'

export interface AirdropData {
  proof: string[]
  veShare: string
  amount: string
}

export interface AirdropResponse {
  proof: string[]
  veShare: BigNumber
  amount: BigNumber
  claimable: BigNumber
}
