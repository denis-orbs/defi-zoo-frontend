import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'
import { parseUnits } from 'viem'
import { useAccount, useChainId } from 'wagmi'

import { isFlashRedeemerEnabled } from '@/config'
import CONTRACTS, { ContractName } from '@/config/contracts'
import { trackOptions } from '@/lib/tracking/tracking'
import { useApproveToken, useOptionsToken, useProtocolToken } from '@/state/assets/hooks'
import { checkTokenAllowance } from '@/state/assets/queries'

import { flashRedeem } from './mutations'
import { fetchFlashRedeemerEstimation, fetchFlashRedeemerMetadata } from './queries'

interface FlashRedeemVariables {
  optionAmount: string
  minUnderlyingOut?: string
  optionTokenDecimals?: number
  underlyingTokenDecimals?: number
  underlyingAmount?: string // Actual underlying tokens received for tracking
}

export const useIsFlashRedeemerEnabled = () => {
  const chainId = useChainId()
  return useMemo(() => (chainId ? isFlashRedeemerEnabled(chainId) : false), [chainId])
}

export const useFlashRedeemerMetadata = () => {
  const chainId = useChainId()
  const enabled = useIsFlashRedeemerEnabled()

  return useQuery({
    queryKey: ['flashRedeemerMetadata', chainId],
    queryFn: () => fetchFlashRedeemerMetadata(chainId),
    enabled: !!chainId && enabled,
    staleTime: 60_000,
    gcTime: 60_000,
  })
}

export const useFlashRedeemerEstimation = (optionAmount: string, paymentTokenDecimals?: number) => {
  const chainId = useChainId()
  const enabled = useIsFlashRedeemerEnabled()
  const { data: optionsToken } = useOptionsToken()
  const { data: protocolToken } = useProtocolToken()
  const optionDecimals = optionsToken?.decimals ?? 18
  const underlyingDecimals = protocolToken?.decimals ?? 18
  const paymentDecimals = paymentTokenDecimals ?? 18

  return useQuery({
    queryKey: ['flashRedeemerEstimation', chainId, optionAmount, optionDecimals, underlyingDecimals, paymentDecimals],
    queryFn: () =>
      fetchFlashRedeemerEstimation(chainId, optionAmount, optionDecimals, underlyingDecimals, paymentDecimals),
    enabled: !!chainId && enabled && !!optionAmount && Number(optionAmount) > 0,
    staleTime: 30_000,
  })
}

export const useFlashRedeem = () => {
  const chainId = useChainId()
  const { address } = useAccount()
  const { data: optionsToken } = useOptionsToken()
  const { data: protocolToken } = useProtocolToken()
  const queryClient = useQueryClient()
  const { mutateAsync: approve } = useApproveToken()

  return useMutation({
    mutationFn: async ({
      optionAmount,
      minUnderlyingOut,
      optionTokenDecimals,
      underlyingTokenDecimals,
    }: FlashRedeemVariables) => {
      if (!chainId || !address) throw new Error('Wallet not connected')
      if (!optionsToken?.address) throw new Error('Options token not available')

      const spender = CONTRACTS[ContractName.OTokenFlashRedeemer][chainId]
      if (!spender) throw new Error('Flash redeemer not configured on this chain')

      const hasAllowance = await checkTokenAllowance({
        tokenAddress: optionsToken.address as `0x${string}`,
        owner: address,
        spender,
        amount: optionAmount,
      })

      if (!hasAllowance) {
        // Convert amount to wei and approve only the exact amount needed for security (not infinite, no buffer)
        const optionAmountWei = parseUnits(optionAmount, optionTokenDecimals ?? optionsToken.decimals ?? 18)
        await approve({
          tokenAddress: optionsToken.address as `0x${string}`,
          spender,
          amount: optionAmountWei.toString(),
          symbol: optionsToken.symbol,
          useInfiniteApproval: false,
          addBuffer: false, // No buffer - approve exact amount only for security
        })
      }

      return flashRedeem({
        account: address,
        chainId,
        optionAmount,
        optionTokenDecimals: optionTokenDecimals ?? optionsToken.decimals ?? 18,
        minUnderlyingOut,
        underlyingTokenDecimals: underlyingTokenDecimals ?? protocolToken?.decimals ?? 18,
      })
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['options'] })
      queryClient.invalidateQueries({ queryKey: ['flashRedeemerEstimation'] })

      trackOptions({
        walletAddress: address,
        fromAmount: variables.optionAmount,
        toAmount: variables.underlyingAmount ?? variables.optionAmount,
        optionToProjectToken: true,
        amountUSD: Number(variables.underlyingAmount ?? variables.optionAmount) * (protocolToken?.price ?? 0),
      })
    },
  })
}
