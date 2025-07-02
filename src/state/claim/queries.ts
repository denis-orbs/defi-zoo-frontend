import { readContracts } from '@wagmi/core'
import { Address } from 'viem'

import { optionTokenClaimAbi } from '@/constant/abi'
import { wagmiConfig } from '@/lib/wagmi'

export const fetchShareData = async ({ address }: { address: Address }) => {
  try {
    const [precision, totalAirdrop, depositedAmount, ratio] = await readContracts(wagmiConfig, {
      contracts:
        // @ts-ignore
        [
          {
            address,
            abi: optionTokenClaimAbi,
            functionName: 'PRECISION',
            args: [],
          },
          {
            address,
            abi: optionTokenClaimAbi,
            functionName: 'totalAirdrop',
            args: [],
          },
          {
            address,
            abi: optionTokenClaimAbi,
            functionName: 'depositedAmount',
            args: ['0x51284CdECCD28a49426bE275450cC2b9256dF42a'], // address bonus uniswap
          },
          {
            address,
            abi: optionTokenClaimAbi,
            functionName: 'RATIO',
            args: [],
          },
        ],
    })

    return {
      precision: precision.result as number,
      totalAirdrop: totalAirdrop.result as number,
      depositedAmount: depositedAmount.result as number,
      ratio: ratio.result as number,
    }
  } catch (error) {
    console.error('Error fetching share data:', error)
    throw new Error('Failed to fetch share data')
  }
}
