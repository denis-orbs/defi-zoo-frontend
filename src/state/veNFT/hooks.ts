import { useQuery } from '@tanstack/react-query'
import { useAccount } from 'wagmi'

import { fetchUserVotingAccountInfo, fetchVeNFTsFromAddress } from '@/state/veNFT/queries'

import { VeNFT, VotingAccountInfo } from './types'

export default function useUserVeNFTs() {
  const { chainId, address: account } = useAccount()
  return useQuery<VeNFT[], Error>({
    queryKey: ['veNFTs', chainId, account],
    queryFn: () => fetchVeNFTsFromAddress({ chainId, account }),
    enabled: !!chainId && !!account,
    placeholderData: [],
  })
}

export function useUserVotingAccountInfo() {
  const { chainId, address: account } = useAccount()
  return useQuery<VotingAccountInfo, Error>({
    queryKey: ['votingAccountInfo', chainId, account],
    queryFn: () => fetchUserVotingAccountInfo({ chainId, account }),
    enabled: !!chainId && !!account,
  })
}
