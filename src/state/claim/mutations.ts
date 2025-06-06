import BigNumber from 'bignumber.js'

import CONTRACTS from '@/config/contracts'
import { optionTokenClaimAbi } from '@/constant/abi'
import { toWei } from '@/lib/utils'
import { writeAndWatchContract } from '@/state/transactions'

export const claimOptionTokens = async ({
  amount,
  bonus,
  chainId,
}: {
  amount: BigNumber
  bonus: boolean
  chainId: number
}) => {
  const amountWei = toWei(amount.toString(), 18)
  const receipt = await writeAndWatchContract({
    address: CONTRACTS.optionTokenClaim[chainId],
    abi: optionTokenClaimAbi,
    functionName: 'claim',
    args: [amountWei.toString(), bonus],
    title: 'Claim Tokens',
    description: 'Claiming tokens',
  })

  return receipt
}
