import { readContract } from '@wagmi/core'
import BigNumber from 'bignumber.js'
import { Address } from 'viem'

import { ERC20Abi } from '@/constant/abi'
import { ZERO_VALUE } from '@/lib/utils'
import { wagmiConfig } from '@/lib/wagmi'
import { Asset } from '@/state/assets'

export const fetchTokenClaimBalance = async ({
  chainId,
  account,
  asset,
}: {
  chainId: number
  account: Address
  asset: Asset
}): Promise<BigNumber> => {
  console.log(chainId)
  const balanceOf = await readContract(wagmiConfig, {
    address: asset.address,
    abi: ERC20Abi,
    functionName: 'balanceOf',
    args: [account],
  })

  return new BigNumber(balanceOf?.toString() || ZERO_VALUE)
}
