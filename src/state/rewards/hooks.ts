import { useQuery } from '@tanstack/react-query'
import { Address } from 'viem'

import { useUserBalances } from '@/state/assets'
import { useGauges } from '@/state/pools'
import { VeNFT } from '@/state/veNFT'

import { fetchGetVeNFTRewards } from './queries'

export const useSinglePairReward = ({
  chainId,
  account,
  veNft,
}: {
  chainId: number
  account: Address
  veNft: VeNFT
}) => {
  // Get gauges data internally
  const { data: gauges } = useGauges({ chainId })
  const { data: assets } = useUserBalances({ chainId, account })

  return useQuery({
    queryKey: ['rewards', chainId, account],
    queryFn: () => fetchGetVeNFTRewards({ chainId, gauges, assets, veNftId: veNft.id }),
    // staleTime: 30_000,
    // Only enable the query when we have the required data
    enabled: !!gauges && !!assets && !!veNft,
  })
}

// // Alternative using wagmi
// export const useSinglePairRewardWagmi = (params: SinglePairRewardParams) => {
//   return useContractReads({
//     address: REWARDS_CONTRACT_ADDRESS,
//     abi: REWARDS_ABI,
//     functionName: 'singlePairReward',
//     args: [params.veTheId, params.poolAddress],
//     watch: true,
//   })
// }
