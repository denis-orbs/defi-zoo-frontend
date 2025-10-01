import { getChainId } from '@wagmi/core'
import { Address } from 'viem'

import { CONTRACTS } from '@/config'
import { merklDistributorAbi } from '@/constant/abi'
import { wagmiConfig } from '@/lib/wagmi'
import { writeAndWatchContract } from '@/state/transactions/index'

export const claimRewardMerkl = async (
  address: Address[],
  tokens: Address[],
  amounts: bigint[],
  proofs: string[][],
) => {
  const chainId = getChainId(wagmiConfig)
  const receipt = await writeAndWatchContract({
    address: CONTRACTS.merklDistributor[chainId],
    abi: merklDistributorAbi,
    functionName: 'claim',
    args: [address, tokens, amounts, proofs],
    title: 'Claim Reward Merkl',
    description: 'Claiming reward Merkl',
  })
  return receipt
}
