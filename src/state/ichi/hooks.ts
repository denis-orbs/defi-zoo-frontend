import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Address, formatUnits, parseUnits } from 'viem'
import { useAccount, useChainId } from 'wagmi'
import { readContract } from 'wagmi/actions'

import { CONTRACTS } from '@/config'
import { ichiVaultAbi } from '@/constant/abi/fusion'
import { LP_SUCCESS_AUTO_CLOSE, LP_SUCCESS_DESC, LP_SUCCESS_TITLE } from '@/constant/toastMessages'
import { successToast } from '@/lib/notify'
import { trackLiquidity } from '@/lib/tracking/tracking'
import { wagmiConfig } from '@/lib/wagmi'
import { useApproveToken, useWrapNativeToken } from '@/state/assets/hooks'
import { checkTokenAllowance } from '@/state/assets/queries'
import { useGaugeStake } from '@/state/pools'
import { Pool } from '@/state/pools/types'
import { startTransactionGroup } from '@/state/transactions/groups'

import { addLiquidityToIchiVault, removeLiquidityFromIchiVault } from './mutations'

/**
 * Hook for depositing into an ICHI vault
 * Handles token wrapping and deposit
 */
export function useIchiDeposit() {
  const queryClient = useQueryClient()
  const { address: account } = useAccount()
  const chainId = useChainId()
  const { mutateAsync: approve } = useApproveToken()
  const { mutateAsync: wrap } = useWrapNativeToken()

  return useMutation({
    mutationFn: async ({
      pool,
      amount,
      amountToWrap,
      slippage,
    }: {
      pool: Pool
      amount: string
      amountToWrap?: string
      slippage: number
    }) => {
      if (!account || !chainId) throw new Error('Missing account or chainId')

      const depositToken = pool.allowed0 ? pool.token0 : pool.token1

      // Convert amounts to wei
      const amountWei = parseUnits(amount, depositToken.decimals)
      const amountToWrapWei = amountToWrap ? parseUnits(amountToWrap, depositToken.decimals) : undefined

      // Handle wrapping if needed
      if (amountToWrapWei) {
        await wrap({ amountWei: amountToWrapWei, chainId })
      }

      // Check token allowance first
      const isApproved = await checkTokenAllowance({
        tokenAddress: depositToken.address as Address,
        spender: CONTRACTS.vaultDepositGuard[chainId],
        amount: amountWei.toString(),
        owner: account,
      })

      // Only approve if needed
      if (!isApproved) {
        await approve({
          tokenAddress: depositToken.address as Address,
          spender: CONTRACTS.vaultDepositGuard[chainId],
          amount: amountWei.toString(),
          symbol: depositToken.symbol,
        })
      }

      return await addLiquidityToIchiVault({
        pool,
        amountWei,
        slippage,
        account,
        chainId,
      })
    },
    onMutate: variables => {
      const depositToken = variables.pool.allowed0 ? variables.pool.token0 : variables.pool.token1
      return { depositToken }
    },
    onSuccess: (data, variables, context) => {
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
      queryClient.invalidateQueries({ queryKey: ['ichiVaults'] })
      trackLiquidity({
        add: true,
        walletAddress: account as string,
        amount: variables.amount,
        currency: variables.pool.symbol,
        pool: variables.pool.symbol,
        contractAddress: variables.pool.gauge.address,
        alm: 'Ichi',
        strategy: variables.pool.type,
        amountUSD: context.depositToken.price * Number(variables.amount),
      })
    },
  })
}

/**
 * Hook to add liquidity to ICHI vault and stake LP tokens
 * Combines deposit and stake operations
 */
export function useIchiAddAndStake() {
  const { address: account } = useAccount()
  const { mutateAsync: deposit } = useIchiDeposit()
  const { mutateAsync: stake } = useGaugeStake()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      pool,
      amount,
      amountToWrap,
      slippage,
    }: {
      pool: Pool
      amount: string | number
      amountToWrap?: string | number
      slippage: number
    }) => {
      // Start the transaction group
      startTransactionGroup({
        title: 'Deposit and Stake LP',
        description: `Deposit ${pool.symbol} and stake in gauge`,
        steps: [
          {
            title: 'Deposit to ICHI Vault',
            description: `Depositing ${amount} ${pool.symbol}`,
          },
          {
            title: 'Stake LP',
            description: 'Staking LP tokens in gauge',
          },
        ],
      })

      // First deposit
      const depositReceipt = await deposit({
        pool,
        amount: amount.toString(),
        amountToWrap: amountToWrap?.toString(),
        slippage,
      })

      const lpBalance = await readContract(wagmiConfig, {
        address: pool.address,
        abi: ichiVaultAbi,
        functionName: 'balanceOf',
        args: [account],
      })

      const stakeReceipt = await stake({
        pool,
        amount: formatUnits(lpBalance, 18),
      })

      return {
        depositReceipt,
        stakeReceipt,
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
      queryClient.invalidateQueries({ queryKey: ['ichiVaults'] })
      successToast(LP_SUCCESS_TITLE, null, null, null, false, LP_SUCCESS_DESC, LP_SUCCESS_AUTO_CLOSE)
    },
  })
}

export function useIchiRemove() {
  const queryClient = useQueryClient()
  const { address: account } = useAccount()
  const chainId = useChainId()

  return useMutation({
    mutationFn: async ({ pool, amount }: { pool: Pool; amount: string | number }) => {
      if (!account || !chainId) throw new Error('Missing account or chainId')

      const amountWei = parseUnits(amount.toString(), 18)

      return removeLiquidityFromIchiVault({
        pool,
        amountWei,
        account,
      })
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
      queryClient.invalidateQueries({ queryKey: ['ichiVaults'] })
      queryClient.invalidateQueries({ queryKey: ['allRewards'] })
      trackLiquidity({
        remove: true,
        walletAddress: account,
        amount: variables.amount,
        currency: variables.pool.symbol,
        pool: variables.pool.symbol,
        contractAddress: variables.pool.address,
        amountUSD: variables.pool.lpPrice * Number(variables.amount),
        alm: 'Ichi',
        strategy: variables.pool.type,
      })
    },
  })
}
