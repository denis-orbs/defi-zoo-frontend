import { readContracts } from '@wagmi/core'

import { CONTRACTS } from '@/config'
import { veNFTAPIAbi } from '@/constant/abi'
import { Asset } from '@/state/assets'
import { Pool } from '@/state/pools'
import { wagmiConfig } from '@/wallets/rainbowkit'

export const fetchGetVeNFTRewards = async ({
  chainId,
  gauges,
  veNftId,
}: {
  chainId: number
  gauges: Pool[]
  assets: Asset[]
  veNftId: number
}) => {
  // Add explicit typing to avoid deep type instantiation
  const callsRewards = gauges.map(pool => ({
    address: CONTRACTS.veNFTAPI[chainId],
    functionName: 'singlePairReward',
    abi: veNFTAPIAbi,
    args: [veNftId, pool.address],
  }))

  // @ts-ignore - Ignore type checking for the contract calls
  const rewards = await readContracts(wagmiConfig, { contracts: callsRewards })

  console.log(rewards)
  return rewards

  // Your fetch logic here
}
