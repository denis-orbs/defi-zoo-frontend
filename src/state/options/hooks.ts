import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { maxUint256 } from 'viem'
import { useAccount, useChainId } from 'wagmi'

import { CONTRACTS } from '@/config'
import { useApproveToken } from '@/state/assets/hooks'
import { checkTokenAllowance } from '@/state/assets/queries'

import {
  exerciseBribeVoteEscrowToken,
  exerciseBribeVoteEscrowTokenAndMerge,
  exerciseOption,
  exerciseOptionToVeNFT,
  exerciseOptionToVeNFTAndMerge,
} from './mutations'
import { fetchOptionsData, fetchOptionsUserData } from './queries'
import { ExerciseParams, OptionsData, OptionsUserData } from './types'

// Query for fetching options contract data
export const useOptionsData = () => {
  const chainId = useChainId()

  return useQuery<OptionsData, Error>({
    queryKey: ['options', chainId],
    queryFn: () => fetchOptionsData({ chainId }),
    enabled: !!chainId,
    refetchInterval: 30000, // Refetch every 30 seconds
    staleTime: 10000, // Consider data stale after 10 seconds
  })
}

// Query for fetching user-specific options data
export const useOptionsUserData = () => {
  const chainId = useChainId()
  const { address: account } = useAccount()
  const { data: optionsData } = useOptionsData()

  return useQuery<OptionsUserData, Error>({
    queryKey: ['options', chainId, account, optionsData?.paymentToken],
    queryFn: () =>
      fetchOptionsUserData({
        chainId,
        account,
        paymentToken: optionsData.paymentToken,
      }),
    enabled: !!chainId && !!account && !!optionsData?.paymentToken,
    refetchInterval: 10000, // Refetch every 10 seconds
    staleTime: 5000, // Consider data stale after 5 seconds
  })
}

// Combined hook for both options and user data
export const useOptions = () => {
  const { data: optionsData, isLoading: isOptionsLoading } = useOptionsData()
  const { data: userData, isLoading: isUserDataLoading } = useOptionsUserData()

  return {
    data: {
      ...optionsData,
      ...userData,
    },
    isLoading: isOptionsLoading || isUserDataLoading,
  }
}

// Mutations

export const useExercise = () => {
  const queryClient = useQueryClient()
  const { address: account, chainId } = useAccount()
  const { mutateAsync: approve } = useApproveToken()

  return useMutation({
    mutationFn: async ({ principalToken, amount, optionAmount }: ExerciseParams) => {
      try {
        // Check allowance
        const hasAllowance = await checkTokenAllowance({
          tokenAddress: principalToken.address,
          owner: account,
          spender: CONTRACTS.optionsToken[chainId],
          amount: amount.toString(),
        })

        // Approve if needed
        if (!hasAllowance) {
          await approve({
            tokenAddress: principalToken.address,
            spender: CONTRACTS.optionsToken[chainId],
            amount: maxUint256.toString(),
            symbol: principalToken.symbol,
          })
        }
        // Execute the exercise
        const receipt = await exerciseOption({
          optionAmount,
          principalAmount: amount,
          principalToken,
          account,
          chainId,
        })

        return receipt
      } catch (error) {
        console.error('Exercise error:', error)
        throw error
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
    },
  })
}

// Hook for exercising bribe vote escrow token
export const useExerciseBribeVoteEscrowToken = () => {
  const queryClient = useQueryClient()
  const { address: account, chainId } = useAccount()

  return useMutation({
    mutationFn: async ({ bribeAmount }: { bribeAmount: number }) => {
      try {
        const receipt = await exerciseBribeVoteEscrowToken({
          bribeAmount,
          account,
          chainId,
        })
        return receipt
      } catch (error) {
        console.error('Exercise BVE token error:', error)
        throw error
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
    },
  })
}

// Hook for exercising bribe vote escrow token and merging
export const useExerciseBribeVoteEscrowTokenAndMerge = () => {
  const queryClient = useQueryClient()
  const { address: account, chainId } = useAccount()

  return useMutation({
    mutationFn: async ({ bribeAmount, targetId }: { bribeAmount: number; targetId: number }) => {
      try {
        const receipts = await exerciseBribeVoteEscrowTokenAndMerge({
          bribeAmount,
          targetId,
          account,
          chainId,
        })
        return receipts
      } catch (error) {
        console.error('Exercise BVE token and merge error:', error)
        throw error
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['veNFTs'] })
    },
  })
}

export const useExerciseOptionToVeNFT = () => {
  const queryClient = useQueryClient()
  const { address: account, chainId } = useAccount()

  return useMutation({
    mutationFn: async ({ optionAmount }: { optionAmount: number }) => {
      if (!account || !chainId) throw new Error('Missing required fields')
      return exerciseOptionToVeNFT({
        optionAmount,
        account,
        chainId,
      })
    },
    onSuccess: () => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['veNFTs'] })
      queryClient.invalidateQueries({ queryKey: ['options'] })
    },
  })
}

export const useExerciseOptionToVeNFTAndMerge = () => {
  const queryClient = useQueryClient()
  const { address: account, chainId } = useAccount()

  return useMutation({
    mutationFn: async ({ optionAmount, targetId }: { optionAmount: number; targetId: number }) => {
      if (!account || !chainId) throw new Error('Missing required fields')
      return exerciseOptionToVeNFTAndMerge({
        optionAmount,
        targetId,
        account,
        chainId,
      })
    },
    onSuccess: () => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['veNFTs'] })
      queryClient.invalidateQueries({ queryKey: ['options'] })
    },
  })
}
