import { Address } from 'viem'

import { crowdsaleAbi } from '@/constant/abi'
import { writeAndWatchContract } from '@/state/transactions'

/**
 * Commits ETH to the crowdsale
 */
export const commitEth = async ({
  crowdsaleAddress,
  amount,
  beneficiary,
}: {
  crowdsaleAddress: Address
  amount: bigint
  beneficiary?: Address
}) => {
  const receipt = await writeAndWatchContract({
    address: crowdsaleAddress,
    abi: crowdsaleAbi,
    functionName: 'commitEth',
    args: [beneficiary || '0x0000000000000000000000000000000000000000', true],
    value: amount,
    title: 'Commit ETH',
    description: 'Committing ETH to the crowdsale',
  })

  return receipt
}

/**
 * Commits tokens to the crowdsale
 */
export const commitTokens = async ({ crowdsaleAddress, amount }: { crowdsaleAddress: Address; amount: bigint }) => {
  const receipt = await writeAndWatchContract({
    address: crowdsaleAddress,
    abi: crowdsaleAbi,
    functionName: 'commitTokens',
    args: [amount, true],
    title: 'Commit Tokens',
    description: 'Committing tokens to the crowdsale',
  })

  return receipt
}

/**
 * Claims tokens from the crowdsale
 */
export const claimTokens = async ({
  crowdsaleAddress,
  withBonus = false,
}: {
  crowdsaleAddress: Address
  withBonus?: boolean
}) => {
  const receipt = await writeAndWatchContract({
    address: crowdsaleAddress,
    abi: crowdsaleAbi,
    functionName: 'withdrawTokens',
    args: [withBonus],
    title: withBonus ? 'Claim Tokens with Bonus' : 'Claim Tokens',
    description: 'Claiming tokens from the crowdsale',
  })
  return receipt
}

/**
 * Withdraws committed funds from the crowdsale
 */
export const withdrawCommitment = async ({ crowdsaleAddress }: { crowdsaleAddress: Address }) => {
  const receipt = await writeAndWatchContract({
    address: crowdsaleAddress,
    abi: crowdsaleAbi,
    functionName: 'withdraw',
    args: [],
    title: 'Withdraw Commitment',
    description: 'Withdrawing committed funds from the crowdsale',
  })

  return receipt
}
