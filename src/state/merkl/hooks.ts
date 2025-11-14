import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Address } from 'viem'
import { useAccount, useChainId } from 'wagmi'

import { FeatureFlag, isFeatureEnabled } from '@/config'
import { useProject } from '@/context/ProjectProvider'

import { claimRewardMerkl } from './mutations'
import { ChainRewardsResponse, MerklCampaign, MerklRewards, UserRewardsMerkl } from './types'

export const useGetAllRewardsMerkl = () => {
  const { chainId, address: account } = useAccount()
  const { currentProject } = useProject()
  const isMerklRewardsEnabled = isFeatureEnabled(currentProject.chain.id, FeatureFlag.MerklRewards)
  return useQuery<MerklRewards, Error>({
    queryKey: ['allRewardsMerkle', chainId, account],
    queryFn: async () => {
      if (!isMerklRewardsEnabled) return { userRewards: [], totalUsd: 0, chainRewards: [], filteredResults: [] }
      const response = await fetch(`https://api.merkl.xyz/v4/opportunities?name=${currentProject.title.toLowerCase()}`)
      const campaignsListData: MerklCampaign[] = await response.json()

      const identifiers = campaignsListData.flatMap(campaign => campaign.aprRecord.breakdowns.map(b => b.identifier))

      const uniqueIdentifiers = [...new Set(identifiers)]

      const responseRewards = await fetch(
        `https://api.merkl.xyz/v4/users/${account}/rewards?chainId=${chainId}&claimableOnly=true`,
      )
      const chainRewards: ChainRewardsResponse[] = await responseRewards.json()

      const validBreakdowns = chainRewards.flatMap(chainReward =>
        chainReward.rewards.flatMap(reward =>
          reward.breakdowns
            .filter(b => {
              const amount = Number(b.amount)
              const claimed = Number(b.claimed)
              return amount - claimed > 0
            })
            .map(b => ({
              ...b,
              token: reward.token,
            })),
        ),
      )

      const validCampaignIds = [...new Set(validBreakdowns.map(b => b.campaignId))]

      const promiseCampaignsList = await Promise.all(
        validCampaignIds.map(async campaignId => {
          try {
            const res = await fetch(`https://api.merkl.xyz/v4/opportunities/campaigns?campaignId=${campaignId}`)
            if (!res.ok) return []
            const data = await res.json()
            return data.map((c: any) => ({ ...c, campaignId }))
          } catch {
            return []
          }
        }),
      )

      const flattenedCampaigns = promiseCampaignsList.flat()

      const combinedResults = validBreakdowns.map(breakdown => {
        const relatedCampaign = flattenedCampaigns.find(c => c.campaignId === breakdown.campaignId)
        const breakdownsIdentifiers = relatedCampaign?.aprRecord?.breakdowns?.map((b: any) => b.identifier) ?? []

        return {
          campaignId: breakdown.campaignId,
          identifiers: breakdownsIdentifiers,
          amount: Number(breakdown.amount) - Number(breakdown.claimed),
          token: breakdown.token,
        }
      })
      const filteredResults = combinedResults
        .map(result => {
          const filteredIdentifiers = result.identifiers.filter(id => uniqueIdentifiers.includes(id))
          return { ...result, identifiers: filteredIdentifiers }
        })
        .filter(result => result.identifiers.length > 0)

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

      const totalUsd = filteredResults.reduce((acc, item) => {
        const amount = item.amount / 10 ** item.token.decimals
        const price = item.token?.price ?? 0
        return acc + amount * price
      }, 0)
      return {
        userRewards,
        totalUsd,
        chainRewards,
        filteredResults,
      }
    },
    enabled: !!chainId && !!account,
    placeholderData: { userRewards: [], totalUsd: 0, chainRewards: [], filteredResults: [] },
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
