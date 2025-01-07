import { useQuery } from '@tanstack/react-query'
import { Address } from 'viem'

import { useUserBalances } from '@/state/assets'
import { useGauges } from '@/state/pools'
import useUserVeNFTs from '@/state/veNFT/hooks'

import { fetchGetVeRewards } from './queries'

export const useSinglePairReward = ({ chainId, account }: { chainId: number; account: Address }) => {
  // Get gauges data internally
  const { data: gauges } = useGauges({ chainId })
  const { data: assets } = useUserBalances({ chainId, account })
  const { data: userVeNfts } = useUserVeNFTs({ chainId, account })

  return useQuery({
    queryKey: ['rewards', chainId, account],
    queryFn: () => fetchGetVeRewards({ chainId, gauges, assets, veNfts: userVeNfts }),
    // staleTime: 30_000,
    // Only enable the query when we have the required data
    enabled: !!gauges && !!assets && !!userVeNfts,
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
