import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import BigNumber from 'bignumber.js'
import { Address } from 'viem'
import { useAccount, useChainId } from 'wagmi'

import { CONTRACTS } from '@/config'
import { useProject } from '@/context/ProjectProvider'
import usePrices from '@/hooks/usePrices'
import { trackRewards } from '@/lib/tracking/tracking'
import { formatAmount } from '@/lib/utils'
import { useUserBalances } from '@/state/assets'
import { useGauges } from '@/state/pools'
import { startTransactionGroup } from '@/state/transactions/groups'
import { VeNFT } from '@/state/veNFT'
import useUserVeNFTs from '@/state/veNFT/hooks'

import {
  claimAllBribeRewards,
  claimAllFeeRewards,
  claimBribeRewards,
  claimFeeRewards,
  claimRebase,
  claimRewardMerkl,
} from './mutations'
import { checkNeedsEpochCatchup, fetchBribeRewards, fetchFeeRewards, fetchGetVeNFTRewards } from './queries'
import {
  CatchupGauge,
  ChainRewardsResponse,
  EpochCatchupResult,
  MerklCampaign,
  MerklRewards,
  PoolWithRewards,
} from './types'

// QUERIES
export const useGetVeNFTRewards = ({ veNft }: { veNft: VeNFT | null }) => {
  // Get gauges data internally
  const { data: gauges, isLoading: gaugesLoading } = useGauges()
  const { data: assets, isLoading: assetsLoading } = useUserBalances()
  const { chainId, address: account } = useAccount()

  const result = useQuery<PoolWithRewards[], Error>({
    queryKey: ['veNFTRewards', chainId, account, veNft?.id],
    queryFn: () => fetchGetVeNFTRewards({ chainId, gauges, assets, veNft }),
    // Only enable the query when we have all required data AND veNft exists
    enabled: !!veNft && gauges?.length > 0 && assets?.length > 0,
    refetchInterval: 30000, // 30 seconds
    placeholderData: prevData => prevData ?? [],
    staleTime: 10000, // 10 seconds
  })

  // Create a custom isLoading state that accounts for dependencies loading
  const isLoading = (gaugesLoading || assetsLoading || result.isLoading) && !!veNft && !result.data?.length

  // Return the query result with our custom isLoading state
  return {
    ...result,
    isLoading,
  }
}

export const useGetBribeRewards = ({ pool, veNft }: { pool: PoolWithRewards; veNft: VeNFT }) =>
  useQuery<Address[], Error>({
    queryKey: ['bribeRewards', pool.address, veNft.id],
    queryFn: () => fetchBribeRewards({ pool, veNft }),
    enabled: !!pool && !!veNft,
    refetchInterval: 10000,
    placeholderData: [],
  })

export const useGetFeeRewards = ({ pool, veNft }: { pool: PoolWithRewards; veNft: VeNFT }) =>
  useQuery<Address[], Error>({
    queryKey: ['feeRewards', pool.address, veNft.id],
    queryFn: () => fetchFeeRewards({ pool, veNft }),
    enabled: !!pool && !!veNft,
    refetchInterval: 500000, // 5 minutes
    placeholderData: [],
  })

export const useGetAllRewards = () => {
  const { data: veNfts } = useUserVeNFTs()
  const { data: gauges } = useGauges()
  const { data: userBalances } = useUserBalances()
  const { chainId, address: account } = useAccount()

  return useQuery<{ pools: PoolWithRewards[]; totalUsd: number }, Error>({
    queryKey: ['allRewards', chainId, account],
    queryFn: async () => {
      if (!veNfts?.length) return { pools: [], totalUsd: 0 }

      // Fetch rewards for all veNFTs in parallel
      const allRewards = await Promise.all(
        veNfts.map(veNft => fetchGetVeNFTRewards({ chainId, gauges, assets: userBalances, veNft, isAllRewards: true })),
      )

      // Merge and deduplicate rewards by pool address
      const uniquePools = allRewards.flat().reduce<PoolWithRewards[]>((unique, reward) => {
        const exists = unique.find(item => item.address === reward.address)
        if (!exists) {
          unique.push(reward)
        }
        return unique
      }, [])

      // Calculate total USD value
      let totalUsd = uniquePools.reduce((total, pool) => total + (pool.totalUsd?.toNumber() || 0), 0)

      // Add rebase rewards if applicable
      const protocolToken = userBalances?.find(
        asset => asset.address?.toLowerCase() === CONTRACTS.protocolToken[chainId]?.toLowerCase(),
      )

      if (veNfts?.length > 0 && protocolToken?.price) {
        veNfts.forEach(veNft => {
          if (veNft.rebase_amount) {
            totalUsd += veNft.rebase_amount.times(protocolToken.price).toNumber()
          }
        })
      }

      return {
        pools: uniquePools,
        totalUsd,
      }
    },
    enabled: !!gauges && !!userBalances && !!veNfts?.length && !!chainId && !!account,
    placeholderData: { pools: [], totalUsd: 0 },
    staleTime: 30000,
  })
}

// MUTATIONS
/**
 * Hook to claim bribe rewards for a specific pool and veNFT
 * Invalidates relevant queries after successful claim
 * @returns Mutation for claiming bribe rewards
 */
export const useClaimBribes = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (params: Parameters<typeof claimBribeRewards>[0]) => {
      try {
        const receipt = await claimBribeRewards(params)
        return receipt
      } catch (error) {
        console.error('Error claiming bribes', error)
        throw error
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['veNFTs'] })
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['votingAccountInfo'] })
      queryClient.invalidateQueries({ queryKey: ['allRewards'] })
      queryClient.invalidateQueries({ queryKey: ['bribeRewards'] })
      queryClient.invalidateQueries({ queryKey: ['veNFTRewards'] })
    },
  })
}

/**
 * Hook to claim fee rewards for a specific pool and veNFT
 * Invalidates relevant queries after successful claim
 * @returns Mutation for claiming fee rewards
 */
export const useClaimFees = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (params: Parameters<typeof claimFeeRewards>[0]) => {
      try {
        const receipt = await claimFeeRewards(params)
        return receipt
      } catch (error) {
        console.error('Error claiming fees', error)
        throw error
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['veNFTs'] })
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['votingAccountInfo'] })
      queryClient.invalidateQueries({ queryKey: ['allRewards'] })
      queryClient.invalidateQueries({ queryKey: ['feeRewards'] })
      queryClient.invalidateQueries({ queryKey: ['veNFTRewards'] })
    },
  })
}

/**
 * Combined hook to claim both bribe and fee rewards
 * Executes both claim transactions in parallel
 * @returns Mutation for claiming both bribe and fee rewards
 */
export const useClaimBribesAndFees = () => {
  const { address: account } = useAccount()
  const { mutateAsync: claimBribes } = useClaimBribes()
  const { mutateAsync: claimFees } = useClaimFees()

  return useMutation({
    mutationFn: async ({ pool, veNft }: { pool: PoolWithRewards; veNft: VeNFT }) => {
      // Fetch both rewards first
      const [bribeTokens, feeTokens] = await Promise.all([
        fetchBribeRewards({ pool, veNft }),
        fetchFeeRewards({ pool, veNft }),
      ])

      // Execute claims in parallel
      if (bribeTokens.length > 0 && feeTokens.length > 0) {
        startTransactionGroup({
          title: 'Claim Rewards',
          description: `Claiming rewards for veNFT #${veNft.id}`,
          steps: [
            {
              title: 'Claim Bribes',
              description: `Claiming bribes for veNFT #${veNft.id}`,
            },
            {
              title: 'Claim Fees',
              description: `Claiming fees for veNFT #${veNft.id}`,
            },
          ],
        })
      }
      const bribeReceipt = await claimBribes({ pool, veNft, bribeTokens })
      const feeReceipt = await claimFees({ pool, veNft, feeTokens })

      return { bribeReceipt, feeReceipt }
    },
    onSuccess: (data, variables) => {
      trackRewards({
        feesAndBribes: true,
        walletAddress: account,
        amountUSD: formatAmount(variables.pool.totalUsd),
        pool: variables.pool.address,
      })
    },
  })
}

/**
 * Hook to claim bribe rewards for all pools of a veNFT
 * Handles batch claiming of all available bribe rewards
 * @returns Mutation for claiming all bribe rewards
 */
export const useClaimAllBribes = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: Parameters<typeof claimAllBribeRewards>[0]) => {
      try {
        const receipt = await claimAllBribeRewards(params)
        return receipt
      } catch (error) {
        console.error('Error claiming all bribes', error)
        throw error
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['veNFTs'] })
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['votingAccountInfo'] })
      queryClient.invalidateQueries({ queryKey: ['allRewards'] })
      queryClient.invalidateQueries({ queryKey: ['bribeRewards'] })
      queryClient.invalidateQueries({ queryKey: ['veNFTRewards'] })
    },
  })
}

/**
 * Hook to claim fee rewards for all pools of a veNFT
 * Handles batch claiming of all available fee rewards
 * @returns Mutation for claiming all fee rewards
 */
export const useClaimAllFees = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (params: Parameters<typeof claimAllFeeRewards>[0]) => {
      try {
        const receipt = await claimAllFeeRewards(params)
        return receipt
      } catch (error) {
        console.error('Error claiming all fees', error)
        throw error
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['veNFTs'] })
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['votingAccountInfo'] })
      queryClient.invalidateQueries({ queryKey: ['allRewards'] })
      queryClient.invalidateQueries({ queryKey: ['feeRewards'] })
      queryClient.invalidateQueries({ queryKey: ['veNFTRewards'] })
    },
  })
}

/**
 * Combined hook to claim all bribe and fee rewards
 * Executes both batch claim transactions in sequence
 * @returns Mutation for claiming all bribe and fee rewards
 */
export const useClaimAllBribesAndFees = () => {
  const { mutateAsync: claimAllBribes } = useClaimAllBribes()
  const { mutateAsync: claimAllFees } = useClaimAllFees()

  return useMutation({
    mutationFn: async ({ pools, veNft }: { pools: PoolWithRewards[]; veNft: VeNFT }) => {
      // Don't await on claimAllBribes so we can line up the fee transaction if its there
      claimAllBribes({ pools, veNft })
      await claimAllFees({ pools, veNft })
    },
  })
}

/**
 * Hook to claim rebase rewards for veNFTs
 * Handles claiming of protocol token rebase rewards
 * @returns Mutation for claiming rebase rewards
 */
export const useClaimRebase = () => {
  const { address: account } = useAccount()
  const queryClient = useQueryClient()
  const prices = usePrices()
  return useMutation({
    mutationFn: claimRebase,
    onMutate: variables => {
      const usdValue = formatAmount(variables.veNft.voting_amount.times(prices.PROJECT_TOKEN))
      return { usdValue }
    },
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ['veNFTs'] })
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['votingAccountInfo'] })
      queryClient.invalidateQueries({ queryKey: ['allRewards'] })
      queryClient.invalidateQueries({ queryKey: ['veNFTRewards'] })
      trackRewards({
        rebase: true,
        walletAddress: account,
        amountUSD: context.usdValue,
      })
    },
  })
}

/**
 * Hook to claim all available rewards (bribes, fees, and rebases)
 * Executes all claim transactions in sequence
 * @returns Mutation for claiming all reward types
 */
export const useClaimAllRewards = () => {
  const queryClient = useQueryClient()
  const { mutateAsync: claimAllBribes } = useClaimAllBribes()
  const { mutateAsync: claimAllFees } = useClaimAllFees()
  const { mutateAsync: claimRebaseMutation } = useClaimRebase()

  return useMutation({
    mutationFn: async ({ pools, veNfts }: { pools: PoolWithRewards[]; veNfts: VeNFT[] }) => {
      try {
        const bribeRewards = pools.filter(pool => pool.isBribeExist)
        const feeRewards = pools.filter(pool => pool.isFeeExist)

        // Determine which claims we'll need to make
        const claimSteps = []
        const claimOperations = []

        // Add bribe claims if any exist
        if (bribeRewards.length > 0) {
          for (const veNft of veNfts) {
            claimSteps.push({
              title: 'Claim Bribes',
              description: `Claiming bribes for veNFT #${veNft.id}`,
            })
            claimOperations.push(() => claimAllBribes({ pools: bribeRewards, veNft }))
          }
        }

        // Add fee claims if any exist
        if (feeRewards.length > 0) {
          for (const veNft of veNfts) {
            claimSteps.push({
              title: 'Claim Fees',
              description: `Claiming fees for veNFT #${veNft.id}`,
            })
            claimOperations.push(() => claimAllFees({ pools: feeRewards, veNft }))
          }
        }

        // Add rebase claims if any veNFTs exist
        if (veNfts.length > 0) {
          for (const veNft of veNfts) {
            if (veNft.rebase_amount?.gt(0)) {
              claimSteps.push({
                title: 'Claim Rebase',
                description: `Claiming rebase rewards for veNFT #${veNft.id}`,
              })
              claimOperations.push(() => claimRebaseMutation({ veNft }))
            }
          }
        }

        // Only start transaction group if there are operations to perform
        if (claimOperations.length > 0) {
          startTransactionGroup({
            title: 'Claim All Rewards',
            description: `Claiming all rewards for ${veNfts.length} veNFT${veNfts.length > 1 ? 's' : ''}`,
            steps: claimSteps,
          })

          // Execute all claim operations in sequence
          for (const operation of claimOperations) {
            await operation()
          }
        }

        return true
      } catch (error) {
        console.error('Error claiming all rewards', error)
        throw error
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['veNFTs'] })
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['votingAccountInfo'] })
      queryClient.invalidateQueries({ queryKey: ['rewards'] })
      queryClient.invalidateQueries({ queryKey: ['bribeRewards'] })
      queryClient.invalidateQueries({ queryKey: ['feeRewards'] })
      queryClient.invalidateQueries({ queryKey: ['veNFTRewards'] })
    },
  })
}

/**
 * Hook to claim all rewards for a specific veNFT
 * Executes bribe, fee, and rebase claims in sequence
 * @returns Mutation for claiming all rewards for one veNFT
 */
export const useClaimAllVeNFTRewards = () => {
  const { address: account } = useAccount()
  const queryClient = useQueryClient()
  const { mutateAsync: claimAllBribes } = useClaimAllBribes()
  const { mutateAsync: claimAllFees } = useClaimAllFees()
  const { mutateAsync: claimRebaseMutation } = useClaimRebase()

  return useMutation({
    mutationFn: async ({ pools, veNft }: { pools: PoolWithRewards[]; veNft: VeNFT; totalUsd: BigNumber }) => {
      try {
        const bribeRewards = pools.filter(pool => pool.isBribeExist)
        const feeRewards = pools.filter(pool => pool.isFeeExist)

        // Determine which claims we'll need to make
        const claimSteps = []
        const claimOperations = []

        // Add bribe claims if any exist
        if (bribeRewards.length > 0) {
          claimSteps.push({
            title: 'Claim Bribes',
            description: `Claiming bribes for veNFT #${veNft.id}`,
          })
          claimOperations.push(() => claimAllBribes({ pools: bribeRewards, veNft }))
        }

        // Add fee claims if any exist
        if (feeRewards.length > 0) {
          claimSteps.push({
            title: 'Claim Fees',
            description: `Claiming fees for veNFT #${veNft.id}`,
          })
          claimOperations.push(() => claimAllFees({ pools: feeRewards, veNft }))
        }

        // Add rebase claim if available
        if (veNft.rebase_amount?.gt(0)) {
          claimSteps.push({
            title: 'Claim Rebase',
            description: `Claiming rebase rewards for veNFT #${veNft.id}`,
          })
          claimOperations.push(() => claimRebaseMutation({ veNft }))
        }

        // Only start transaction group if there are operations to perform
        if (claimOperations.length > 0) {
          startTransactionGroup({
            title: 'Claim All Rewards',
            description: `Claiming all rewards for veNFT #${veNft.id}`,
            steps: claimSteps,
          })

          // Execute all claim operations in sequence
          for (const operation of claimOperations) {
            await operation()
          }
        }

        return true
      } catch (error) {
        console.error('Error claiming all veNFT rewards', error)
        throw error
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['veNFTs'] })
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['votingAccountInfo'] })
      queryClient.invalidateQueries({ queryKey: ['allRewards'] })
      queryClient.invalidateQueries({ queryKey: ['bribeRewards'] })
      queryClient.invalidateQueries({ queryKey: ['feeRewards'] })
      queryClient.invalidateQueries({ queryKey: ['veNFTRewards'] })
      trackRewards({
        walletAddress: account,
        amountUSD: formatAmount(variables.totalUsd),
      })
    },
  })
}

/**
 * Hook to check if a veNFT needs epoch catchup for claiming rewards
 * Returns information about contracts that need catchup
 */
export const useNeedsEpochCatchup = (veNft: VeNFT | null) => {
  const { data: gauges } = useGauges()
  const { data: assets } = useUserBalances()
  const { chainId } = useAccount()

  return useQuery<EpochCatchupResult, Error>({
    queryKey: ['needsEpochCatchup', chainId, veNft?.id],
    queryFn: () => checkNeedsEpochCatchup({ chainId, veNft, gauges, assets }),
    enabled: !!veNft && !!chainId && !!gauges?.length && !!assets?.length,
    staleTime: 5 * 60 * 1000, // 5 minutes
    placeholderData: {
      needsCatchup: false,
      nftIsOld: false,
      affectedGauges: [],
    },
  })
}

/**
 * Hook to catch up epochs for both bribe and fee rewards
 * Similar to useClaimBribesAndFees but skips fetching rewards
 * @returns Mutation for catching up epochs
 */
export const useCatchupEpochs = () => {
  const queryClient = useQueryClient()
  const { mutateAsync: claimBribes } = useClaimBribes()
  const { mutateAsync: claimFees } = useClaimFees()

  return useMutation({
    mutationFn: async ({ pool, veNft }: { pool: CatchupGauge; veNft: VeNFT }) => {
      // Determine which claims to make based on pool type
      const needsBribeCatchup = pool.type === 'bribe' || pool.typeNote?.includes('bribe')
      const needsFeeCatchup = pool.type === 'fee' || pool.typeNote?.includes('fee')

      // Get the actual token addresses from the gauge's bribe and fee contracts
      let bribeTokens: Address[] = []
      let feeTokens: Address[] = []

      // If we need to catch up bribes, get the bribe tokens from the gauge
      if (needsBribeCatchup && pool.gauge?.bribe) {
        // Use the bribe tokens from the gauge if available
        if (pool.gauge.bribes?.bribe) {
          bribeTokens = pool.gauge.bribes.bribe.map(bribe => bribe.address as Address)
        }
      }

      // If we need to catch up fees, get the fee tokens from the gauge
      if (needsFeeCatchup && pool.gauge?.fee) {
        // Use the fee tokens from the gauge if available
        if (pool.gauge.bribes?.fee) {
          feeTokens = pool.gauge.bribes.fee.map(fee => fee.address as Address)
        }
      }

      // Execute catchups as needed
      let bribeReceipt = null
      let feeReceipt = null

      if (needsBribeCatchup && bribeTokens.length > 0) {
        bribeReceipt = await claimBribes({ pool, veNft, bribeTokens })
      }

      if (needsFeeCatchup && feeTokens.length > 0) {
        feeReceipt = await claimFees({ pool, veNft, feeTokens })
      }

      return { bribeReceipt, feeReceipt }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['veNFTs'] })
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['votingAccountInfo'] })
      queryClient.invalidateQueries({ queryKey: ['rewards'] })
      queryClient.invalidateQueries({ queryKey: ['bribeRewards'] })
      queryClient.invalidateQueries({ queryKey: ['feeRewards'] })
      queryClient.invalidateQueries({ queryKey: ['veNFTRewards'] })
      queryClient.invalidateQueries({ queryKey: ['needsEpochCatchup'] })
    },
  })
}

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
  })
}

export function useClaimRewardMerkl() {
  const queryClient = useQueryClient()
  const { address: account } = useAccount()
  const chainId = useChainId()

  return useMutation({
    mutationFn: async ({ userRewards }: { userRewards: ChainRewardsResponse[] }) => {
      if (!account || !chainId) throw new Error('Missing account or chainId')
      if (userRewards.length === 0) throw new Error('No user rewards')
      const tokens = userRewards[0].rewards.map(reward => reward.token.address as Address)
      const amounts = userRewards[0].rewards.map(reward => BigInt(reward.amount))
      const proofs = userRewards[0].rewards.map(reward => reward.proofs as string[])
      const recipient = userRewards[0].rewards.map(reward => reward.recipient as Address)
      const receipt = await claimRewardMerkl(recipient, tokens, amounts, proofs)
      return receipt
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['allRewardsMerkle', chainId, account] })
    },
  })
}
