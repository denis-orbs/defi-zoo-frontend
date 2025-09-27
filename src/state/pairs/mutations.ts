import { Address } from 'viem'

import { pairAbi } from '@/constant/abi'
import { writeAndWatchContract } from '@/state/transactions'

/**
 * Claims fee rewards from a V1 pair contract
 * @param pairAddress Address of the pair contract
 */
export const claimFeeRewards = async ({
  pairAddress,
  symbol,
  title,
}: {
  pairAddress: Address
  symbol: string
  title: string
}) => {
  const receipt = await writeAndWatchContract({
    address: pairAddress,
    abi: pairAbi,
    functionName: 'claimFees',
    args: [],
    title: 'Claim Fees',
    description: `Claiming trading fees for ${symbol} ${title}`,
    isChunk: true,
  })

  return receipt
}
