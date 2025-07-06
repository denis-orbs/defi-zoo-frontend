import { readContracts } from '@wagmi/core'
import { Address } from 'viem'

import { optionTokenClaimAbi } from '@/constant/abi'
import { wagmiConfig } from '@/lib/wagmi'

export const fetchShareData = async ({ address }: { address: Address }) => {
  try {
    // First get the UNI token address and total airdrop
    const [extraTokens0, totalAirdrop] = await readContracts(wagmiConfig, {
      contracts:
        // @ts-ignore
        [
          {
            address,
            abi: optionTokenClaimAbi,
            functionName: 'extraTokens',
            args: [0], // UNI token address
          },
          {
            address,
            abi: optionTokenClaimAbi,
            functionName: 'totalAirdrop',
            args: [],
          },
        ],
    })

    // Then get the deposited amount for the UNI token
    const [depositedAmount] = await readContracts(wagmiConfig, {
      contracts:
        // @ts-ignore
        [
          {
            address,
            abi: optionTokenClaimAbi,
            functionName: 'depositedAmount',
            args: [extraTokens0.result], // Use the actual UNI token address
          },
        ],
    })

    return {
      extraTokenAddress: extraTokens0.result as string,
      totalAirdrop: totalAirdrop.result as number,
      depositedAmount: depositedAmount.result as number,
    }
  } catch (error) {
    console.error('Error fetching share data:', error)
    throw new Error('Failed to fetch share data')
  }
}
