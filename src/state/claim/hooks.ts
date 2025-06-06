import { useMutation, useQueryClient } from '@tanstack/react-query'
import BigNumber from 'bignumber.js'
import { Address, parseUnits } from 'viem'
import { useAccount, useBalance, useReadContract } from 'wagmi'

import { CONTRACTS } from '@/config'
import { optionTokenClaimAbi } from '@/constant/abi'
import { trackClaimOptionTokens } from '@/lib/tracking/tracking'
import { fromWei, ZERO_VALUE } from '@/lib/utils'
import { useApproveToken, useTokenByAddress } from '@/state/assets'
import { checkTokenAllowance } from '@/state/assets/queries'
import { claimOptionTokens } from '@/state/claim/mutations'

export function useTokenClaimBalance() {
  const { chainId, address: account } = useAccount()
  const optionTokenClaimAddress = CONTRACTS.optionTokenClaim[chainId]

  const { data: tokenClaimAddress } = useReadContract({
    address: optionTokenClaimAddress,
    abi: optionTokenClaimAbi,
    functionName: 'claimToken',
    chainId,
    query: {
      enabled: Boolean(chainId && account),
      staleTime: 60_000,
    },
  })

  const { data: token } = useTokenByAddress({
    address: tokenClaimAddress as `0x${string}`,
  })
  const { data, ...rest } = useBalance({
    address: account,
    token: tokenClaimAddress as `0x${string}`,
    chainId,
    query: {
      enabled: Boolean(tokenClaimAddress && account),
      staleTime: 60_000,
    },
  })

  return {
    data: { balance: fromWei(data?.value ?? ZERO_VALUE, token?.decimals ?? 18), token },
    ...rest,
  }
}

export function useClaimOptionTokens() {
  const queryClient = useQueryClient()
  const { chainId, address: account } = useAccount()
  const { mutateAsync: approve } = useApproveToken()

  return useMutation({
    mutationFn: async ({
      amount,
      bonus,
      tokenAddress,
    }: {
      amount: BigNumber
      bonus: boolean
      tokenAddress: Address
    }) => {
      if (!account) throw new Error('No account connected')

      const amountWei = parseUnits(amount.toString(), 18).toString()

      const hasAllowance = await checkTokenAllowance({
        tokenAddress,
        owner: account,
        spender: CONTRACTS.optionTokenClaim[chainId],
        amount: amountWei,
      })

      if (!hasAllowance) {
        await approve({
          tokenAddress,
          spender: CONTRACTS.optionTokenClaim[chainId],
          amount: amountWei,
          symbol: 'Symbol',
        })
      }

      const receipt = await claimOptionTokens({
        amount,
        bonus,
        chainId,
      })

      return receipt
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({
        queryKey: ['balance', { address: account, chainId, token: variables.tokenAddress }],
      })
      trackClaimOptionTokens({ walletAddress: account, amount: +variables.amount, bonus: variables.bonus })
    },
  })
}
