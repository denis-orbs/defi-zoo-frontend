import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback, useMemo } from 'react'
import { maxUint256 } from 'viem'
import { useAccount, useChainId } from 'wagmi'

import { CONTRACTS } from '@/config'
import { useProject } from '@/context/ProjectProvider'
import { trackOptions } from '@/lib/tracking/tracking'
import { useProtocolTokens } from '@/state/assets'
import { useApproveToken, useBribeToken, useOptionsToken } from '@/state/assets/hooks'
import { checkTokenAllowance } from '@/state/assets/queries'
import { fetchTotalNftsMinted } from '@/state/veNFT/queries'

import {
  exerciseBribeVoteEscrowToken,
  exerciseBribeVoteEscrowTokenAndMerge,
  exerciseOption,
  exerciseOptionToVeNFT,
  exerciseOptionToVeNFTAndMerge,
} from './mutations'
import { fetchOptionsData, fetchOptionsUserData } from './queries'
import { ExerciseParams, OptionsData, OptionsUserData } from './types'

/**
 * Hook to fetch global options contract data
 * Includes payment token, total supply, etc.
 * @returns Query result containing options contract data
 */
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

/**
 * Hook to fetch user-specific options data
 * Includes balances, allowances, etc.
 * @returns Query result containing user's options data
 */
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

/**
 * Combined hook for both options and user data
 * Merges global and user-specific data into a single object
 * @returns Combined options and user data with loading state
 */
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

/**
 * Hook to exercise options for underlying assets
 * Handles token approval flow before exercise
 * Applies default slippage to principal amount
 */
export const useExercise = () => {
  const queryClient = useQueryClient()
  const { address: account, chainId } = useAccount()
  const { mutateAsync: approve } = useApproveToken()
  const { data: optionToken } = useOptionsToken()

  return useMutation({
    mutationFn: async ({ principalToken, amount, optionAmount }: ExerciseParams) => {
      try {
        // Check allowance with string amount
        const hasAllowance = await checkTokenAllowance({
          tokenAddress: principalToken.address,
          owner: account,
          spender: CONTRACTS.optionsToken[chainId],
          amount, // Already a string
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
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      trackOptions({
        optionToProjectToken: true,
        walletAddress: account,
        fromAmount: variables.optionAmount,
        toAmount: variables.optionAmount,
        amountUSD: Number(variables.optionAmount) * (optionToken?.price ?? 0),
      })
    },
  })
}

/**
 * Hook to exercise Bribe Vote Escrow tokens
 * Creates a new veNFT from BVE tokens
 */
export const useExerciseBribeVoteEscrowToken = () => {
  const queryClient = useQueryClient()
  const { address: account, chainId } = useAccount()
  const { data: bribeToken } = useBribeToken()

  return useMutation({
    mutationFn: async ({ bribeAmount }: { bribeAmount: string }) => {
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
    onSuccess: (data, variables) => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      trackOptions({
        walletAddress: account,
        fromAmount: variables.bribeAmount,
        toAmount: variables.bribeAmount,
        amountUSD: Number(variables.bribeAmount) * (bribeToken?.price ?? 0),
      })
    },
  })
}

/**
 * Hook to exercise BVE tokens and merge the resulting veNFT
 * Handles both exercise and merge transactions in sequence
 */
export const useExerciseBribeVoteEscrowTokenAndMerge = () => {
  const queryClient = useQueryClient()
  const { address: account, chainId } = useAccount()
  const { data: bribeToken } = useBribeToken()

  return useMutation({
    mutationFn: async ({ bribeAmount, targetId }: { bribeAmount: string; targetId: number }) => {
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
    onSuccess: (data, variables) => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['veNFTs'] })
      trackOptions({
        walletAddress: account,
        fromAmount: variables.bribeAmount,
        toAmount: variables.bribeAmount,
        amountUSD: Number(variables.bribeAmount) * (bribeToken?.price ?? 0),
      })
    },
  })
}

/**
 * Hook to exercise options directly into a veNFT
 * Creates a new veNFT from exercised options
 */
export const useExerciseOptionToVeNFT = () => {
  const queryClient = useQueryClient()
  const { address: account, chainId } = useAccount()
  const { data: optionToken } = useOptionsToken()

  return useMutation({
    mutationFn: async ({ optionAmount }: { optionAmount: string }) => {
      if (!account || !chainId) throw new Error('Missing required fields')
      return exerciseOptionToVeNFT({
        optionAmount,
        account,
        chainId,
      })
    },
    onMutate: async _variables => {
      const totalNfts = await fetchTotalNftsMinted({ chainId })
      const createdNftId = totalNfts.toNumber() + 1
      return { createdNftId }
    },
    onSuccess: (data, variables, context) => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['veNFTs'] })
      queryClient.invalidateQueries({ queryKey: ['options'] })
      trackOptions({
        optionToVeNFT: true,
        walletAddress: account,
        veNFTid: context.createdNftId.toString(),
        fromAmount: variables.optionAmount,
        toAmount: variables.optionAmount,
        amountUSD: Number(variables.optionAmount) * (optionToken?.price ?? 0),
      })
    },
  })
}

/**
 * Hook to exercise options into a veNFT and merge with existing one
 * Handles both exercise and merge transactions in sequence
 */
export const useExerciseOptionToVeNFTAndMerge = () => {
  const queryClient = useQueryClient()
  const { address: account, chainId } = useAccount()
  const { data: optionToken } = useOptionsToken()

  return useMutation({
    mutationFn: async ({ optionAmount, targetId }: { optionAmount: string; targetId: number }) => {
      if (!account || !chainId) throw new Error('Missing required fields')
      return exerciseOptionToVeNFTAndMerge({
        optionAmount,
        targetId,
        account,
        chainId,
      })
    },
    onSuccess: (data, variables) => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['veNFTs'] })
      queryClient.invalidateQueries({ queryKey: ['options'] })
      trackOptions({
        optionToVeNFT: true,
        walletAddress: account,
        fromAmount: variables.optionAmount,
        toAmount: variables.optionAmount,
        amountUSD: Number(variables.optionAmount) * (optionToken?.price ?? 0),
      })
    },
  })
}

export type SwapType = 'protocol' | 'options' | 'bribe'

/**
 * Hook to manage options swap state and URL synchronization
 * Handles token selection and type management for the options swap interface
 */
export function useOptionsSwapState() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { currentProject } = useProject()
  const { protocolToken, optionsToken, bribeToken } = useProtocolTokens()

  // Get the current type from URL or default to 'options'
  const currentType = (searchParams.get('type') as SwapType) || 'options'

  // Define the mapping between types and tokens
  const typeToTokens = useMemo(
    () => ({
      protocol: {
        input: optionsToken?.symbol,
        output: protocolToken?.symbol,
      },
      options: {
        input: optionsToken?.symbol,
        output: currentProject?.veNft?.symbol,
      },
      bribe: {
        input: bribeToken?.symbol,
        output: currentProject?.veNft?.symbol,
      },
    }),
    [optionsToken?.symbol, protocolToken?.symbol, bribeToken?.symbol, currentProject?.veNft?.symbol],
  )

  // Update URL and return new tokens
  const updateSwapType = useCallback(
    (type: SwapType) => {
      const newParams = new URLSearchParams(searchParams.toString())
      newParams.set('type', type)
      router.replace(`?${newParams.toString()}`, { scroll: false })
      return typeToTokens[type]
    },
    [router, searchParams, typeToTokens],
  )

  // Get type based on input/output combination
  const getTypeFromTokens = useCallback(
    (input: string, output: string) => {
      if (input === bribeToken?.symbol) {
        return 'bribe'
      }
      if (input === optionsToken?.symbol) {
        return output === protocolToken?.symbol ? 'protocol' : 'options'
      }
      return null
    },
    [bribeToken?.symbol, optionsToken?.symbol, protocolToken?.symbol],
  )

  // Handle input token changes
  const handleInputChange = useCallback(
    (inputSymbol: string) => {
      if (inputSymbol === bribeToken?.symbol) {
        return updateSwapType('bribe')
      }
      if (inputSymbol === optionsToken?.symbol) {
        // Keep the current output if valid, otherwise default to options
        const currentOutput = typeToTokens[currentType].output
        const newType = currentOutput === protocolToken?.symbol ? 'protocol' : 'options'
        return updateSwapType(newType)
      }
      return null
    },
    [bribeToken?.symbol, optionsToken?.symbol, currentType, typeToTokens, protocolToken?.symbol, updateSwapType],
  )

  // Handle output token changes
  const handleOutputChange = useCallback(
    (outputSymbol: string) => {
      const currentInput = typeToTokens[currentType].input
      const newType = getTypeFromTokens(currentInput, outputSymbol)
      if (newType) {
        return updateSwapType(newType)
      }
      return null
    },
    [currentType, typeToTokens, getTypeFromTokens, updateSwapType],
  )

  return {
    currentType,
    currentTokens: typeToTokens[currentType],
    updateSwapType,
    handleInputChange,
    handleOutputChange,
  }
}
