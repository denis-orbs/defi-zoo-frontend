import { readContracts } from '@wagmi/core'

import { CONTRACTS } from '@/config'
import { veNFTAPIAbi } from '@/constant/abi'
import { Asset } from '@/state/assets'
import { Pool } from '@/state/pools'
import { VeNFT } from '@/state/veNFT'
import { wagmiConfig } from '@/wallets/rainbowkit'

export const fetchGetVeRewards = async ({
  chainId,
  gauges,
  veNfts,
}: {
  chainId: number
  gauges: Pool[]
  assets: Asset[]
  veNfts: VeNFT[]
}) => {
  // Add explicit typing to avoid deep type instantiation
  const callsRewards = gauges.map(pool => ({
    address: CONTRACTS.veNFTAPI[chainId],
    functionName: 'singlePairReward',
    abi: veNFTAPIAbi,
    args: [veNfts, pool.address],
  }))

  // @ts-ignore - Ignore type checking for the contract calls
  const rewards = await readContracts(wagmiConfig, { contracts: callsRewards })

  console.log(rewards)
  return rewards

  // Your fetch logic here
}
