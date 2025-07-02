import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import BigNumber from 'bignumber.js'
import { Address, parseUnits } from 'viem'
import { useAccount, useBalance } from 'wagmi'

import { CONTRACTS } from '@/config'
import { trackClaimOptionTokens } from '@/lib/tracking/tracking'
import { fromWei, ZERO_VALUE } from '@/lib/utils'
import { Asset, useApproveToken, useTokenByAddress } from '@/state/assets'
import { checkTokenAllowance } from '@/state/assets/queries'
import { claimOptionTokens } from '@/state/claim/mutations'
import { fetchShareData } from '@/state/claim/queries'

export function useTokenClaimBalance(earlyToken: Asset) {
  const { chainId, address: account } = useAccount()
  const earlyTokenAddress = earlyToken.address

  const { data: token } = useTokenByAddress({
    address: earlyTokenAddress as `0x${string}`,
  })
  const { data, ...rest } = useBalance({
    address: account,
    token: earlyTokenAddress as `0x${string}`,
    chainId,
    query: {
      enabled: Boolean(earlyTokenAddress && account),
      staleTime: 60_000,
    },
  })
  const { data: shareData } = useQuery({
    queryKey: ['shareData', earlyTokenAddress],
    queryFn: () => fetchShareData({ address: CONTRACTS.earlyClaim[chainId] }),
    enabled: Boolean(earlyTokenAddress),
  })
  return {
    data: {
      balance: fromWei(data?.value ?? ZERO_VALUE, token?.decimals ?? 18),
      token: {
        ...token,
        balance: data?.value ?? ZERO_VALUE,
        formattedBalance: fromWei(data?.value ?? ZERO_VALUE, token?.decimals ?? 18).toString(),
        ...earlyToken,
      },
      ...shareData,
    },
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
        spender: CONTRACTS.earlyClaim[chainId],
        amount: amountWei,
      })

      if (!hasAllowance) {
        await approve({
          tokenAddress,
          spender: CONTRACTS.earlyClaim[chainId],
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
