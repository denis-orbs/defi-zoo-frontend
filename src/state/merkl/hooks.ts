import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Address } from 'viem'
import { useAccount, useChainId } from 'wagmi'

import { useProject } from '@/context/ProjectProvider'

import { claimRewardMerkl } from './mutations'
import { ChainRewardsResponse, MerklCampaign, MerklRewards, UserRewardsMerkl } from './types'

export const useGetAllRewardsMerkl = () => {
  const { chainId, address: account } = useAccount()
  const { currentProject } = useProject()
  return useQuery<MerklRewards, Error>({
    queryKey: ['allRewardsMerkle', chainId, account],
    queryFn: async () => {
      const response = await fetch(`https://api.merkl.xyz/v4/opportunities?name=${currentProject.title.toLowerCase()}`)
      const campaignsListData: MerklCampaign[] = await response.json()
      const responseRewards = await fetch(
        `https://api.merkl.xyz/v4/users/${account}/rewards?chainId=${chainId}&claimableOnly=true`,
      )
      const chainRewards: ChainRewardsResponse[] = await responseRewards.json()
      const identifiers = campaignsListData.flatMap(campaign => campaign.aprRecord.breakdowns.map(b => b.identifier))

      const uniqueIdentifiers = [...new Set(identifiers)]
      const userRewards = chainRewards.flatMap(chainReward =>
        chainReward.rewards
          .map(reward => {
            const matchedBreakdowns = reward.breakdowns.filter(b => uniqueIdentifiers.includes(b.campaignId))

            if (matchedBreakdowns.length > 0) {
              return {
                token: reward.token,
                breakdowns: matchedBreakdowns,
                proofs: reward.proofs,
                amount: reward.amount,
              }
            }
            return null
          })
          .filter(
            (
              item,
            ): item is {
              token: (typeof chainReward.rewards)[number]['token']
              breakdowns: (typeof chainReward.rewards)[number]['breakdowns']
              proofs: (typeof chainReward.rewards)[number]['proofs']
              amount: (typeof chainReward.rewards)[number]['amount']
            } => item !== null,
          ),
      )

      const totalUsd = userRewards.reduce((globalAcc, reward) => {
        const totalAmount = reward.breakdowns.reduce(
          (acc, b) => acc + (BigInt(b.amount) - BigInt(b.claimed)),
          BigInt(0),
        )

        const normalized = Number(totalAmount) / 10 ** reward.token.decimals

        return globalAcc + normalized * reward.token.price
      }, 0)
      return {
        userRewards,
        totalUsd,
        chainRewards,
      }
    },
    enabled: !!chainId && !!account,
    placeholderData: { userRewards: [], totalUsd: 0, chainRewards: [] },
    staleTime: 30000,
    refetchInterval: 600_000, // 10 minutes
  })
}

export function useClaimRewardMerkl() {
  const queryClient = useQueryClient()
  const { address: account } = useAccount()
  const chainId = useChainId()

  return useMutation({
    mutationFn: async ({ userRewards }: { userRewards: UserRewardsMerkl[] }) => {
      if (!account || !chainId) throw new Error('Missing account or chainId')
      if (userRewards.length === 0) throw new Error('No user rewards')
      const tokens = userRewards.map(reward => reward.token.address as Address)
      const amounts = userRewards.map(reward => BigInt(reward.amount))
      const proofs = userRewards.map(reward => reward.proofs as string[])
      const recipient = userRewards.map(() => account)
      const receipt = await claimRewardMerkl(recipient, tokens, amounts, proofs)
      return receipt
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['allRewardsMerkle', chainId, account] })
    },
  })
}
