import { useQuery } from '@tanstack/react-query'
import { Address } from 'viem'

import { fetchUserVotingAccountInfo, fetchVeNFTsFromAddress } from '@/state/veNFT/queries'

import { VeNFT, VotingAccountInfo } from './types'

export default function useUserVeNFTs({ chainId, account }: { chainId: number; account: Address }) {
  return useQuery<VeNFT[], Error>({
    queryKey: ['veNFTs', chainId, account],
    queryFn: () => fetchVeNFTsFromAddress({ chainId, account }),
    enabled: !!chainId && !!account,
    placeholderData: [],
  })
}

export function useUserVotingAccountInfo({ chainId, account }: { chainId: number; account: Address }) {
  return useQuery<VotingAccountInfo, Error>({
    queryKey: ['votingAccountInfo', chainId, account],
    queryFn: () => fetchUserVotingAccountInfo({ chainId, account }),
    enabled: !!chainId && !!account,
  })
}
