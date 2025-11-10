import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Address, formatUnits, parseUnits } from 'viem'
import { useAccount, useChainId } from 'wagmi'
import { readContract } from 'wagmi/actions'

import { NATIVE_CURRENCY } from '@/config'
import { clipHypervisorAbi } from '@/constant/abi/fusion'
import { LP_SUCCESS_AUTO_CLOSE, LP_SUCCESS_DESC, LP_SUCCESS_TITLE } from '@/constant/toastMessages'
import { successToast } from '@/lib/notify'
import { trackLiquidity } from '@/lib/tracking/tracking'
import { wagmiConfig } from '@/lib/wagmi'
import { useApproveToken, useWrapNativeToken } from '@/state/assets/hooks'
import { checkTokenAllowance } from '@/state/assets/queries'
import { useGaugeStake } from '@/state/pools'
import { Pool } from '@/state/pools/types'
import { startTransactionGroup } from '@/state/transactions/groups'

import { addLiquidityToClipPool, removeLiquidityFromClipPool } from './mutations'

/**
 * Hook for depositing into a Clip pool
 * Handles token wrapping and deposit
 */
export function useClipDeposit() {
  const queryClient = useQueryClient()
  const { address: account } = useAccount()
  const chainId = useChainId()
  const { mutateAsync: approve } = useApproveToken()
  const { mutateAsync: wrap } = useWrapNativeToken()

  return useMutation({
    mutationFn: async ({
      pool,
      amount0,
      amount1,
      amountToWrap,
    }: {
      pool: Pool
      amount0: string
      amount1: string
      amountToWrap?: string
    }) => {
      if (!account || !chainId) throw new Error('Missing account or chainId')

      // Convert amounts to wei
      const amount0Wei = parseUnits(amount0, pool.token0.decimals)
      const amount1Wei = parseUnits(amount1, pool.token1.decimals)
      const amountToWrapWei = amountToWrap ? parseUnits(amountToWrap, NATIVE_CURRENCY[chainId].decimals) : undefined

      // Handle wrapping if needed
      if (amountToWrapWei) {
        await wrap({ amountWei: amountToWrapWei, chainId })
      }

      // Check token allowances
      const isToken0Approved = await checkTokenAllowance({
        tokenAddress: pool.token0.address as Address,
        spender: pool.address,
        amount: amount0Wei.toString(),
        owner: account,
      })

      const isToken1Approved = await checkTokenAllowance({
        tokenAddress: pool.token1.address as Address,
        spender: pool.address,
        amount: amount1Wei.toString(),
        owner: account,
      })

      // Approve tokens if needed
      if (!isToken0Approved) {
        await approve({
          tokenAddress: pool.token0.address as Address,
          spender: pool.address,
          amount: amount0Wei.toString(),
          symbol: pool.token0.symbol,
        })
      }

      if (!isToken1Approved) {
        await approve({
          tokenAddress: pool.token1.address as Address,
          spender: pool.address,
          amount: amount1Wei.toString(),
          symbol: pool.token1.symbol,
        })
      }

      return addLiquidityToClipPool({
        pool,
        amount0Wei,
        amount1Wei,
        account,
      })
    },
    onMutate: variables => {
      const price0 = variables.pool.token0.price
      const price1 = variables.pool.token1.price
      const amountUSD = price0 * Number(variables.amount0) + price1 * Number(variables.amount1)
      return { amountUSD }
    },
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
      trackLiquidity({
        add: true,
        walletAddress: account as string,
        amount0: variables.amount0,
        amount1: variables.amount1,
        currency: variables.pool.symbol,
        pool: variables.pool.symbol,
        contractAddress: variables.pool.address,
        alm: 'Clipfinance',
        strategy: variables.pool.type,
        amountUSD: context.amountUSD,
      })
    },
  })
}

/**
 * Hook to add liquidity to Clip pool and stake LP tokens
 * Combines deposit and stake operations
 */
export function useClipAddAndStake() {
  const { address: account } = useAccount()
  const { mutateAsync: deposit } = useClipDeposit()
  const { mutateAsync: stake } = useGaugeStake()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      pool,
      amount0,
      amount1,
      amountToWrap,
    }: {
      pool: Pool
      amount0: string
      amount1: string
      amountToWrap?: string
    }) => {
      // Start the transaction group
      startTransactionGroup({
        title: 'Deposit and Stake LP',
        description: `Deposit ${pool.symbol} and stake in gauge`,
        steps: [
          {
            title: 'Add Liquidity',
            description: `Adding liquidity to ${pool.symbol}`,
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
        amount0,
        amount1,
        amountToWrap,
      })

      // Get LP balance
      const lpBalance = await readContract(wagmiConfig, {
        address: pool.address,
        abi: clipHypervisorAbi,
        functionName: 'balanceOf',
        args: [account],
      })

      // Stake LP tokens
      const stakeReceipt = await stake({
        pool,
        amount: formatUnits(lpBalance, 18),
      })

      return {
        depositReceipt,
        stakeReceipt,
        lpBalance,
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
      successToast(LP_SUCCESS_TITLE, null, null, null, false, LP_SUCCESS_DESC, LP_SUCCESS_AUTO_CLOSE)
    },
  })
}

/**
 * Hook for removing liquidity from a Clip pool
 */
export function useClipRemove() {
  const queryClient = useQueryClient()
  const { address: account } = useAccount()
  const chainId = useChainId()

  return useMutation({
    mutationFn: async ({ pool, amount }: { pool: Pool; amount: string }) => {
      if (!account || !chainId) throw new Error('Missing account or chainId')

      const amountWei = parseUnits(amount, 18)

      return removeLiquidityFromClipPool({
        pool,
        amountWei,
        account,
      })
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
      queryClient.invalidateQueries({ queryKey: ['allRewards'] })
      trackLiquidity({
        remove: true,
        walletAddress: account,
        amount: variables.amount,
        currency: variables.pool.symbol,
        pool: variables.pool.symbol,
        contractAddress: variables.pool.address,
        amountUSD: variables.pool.lpPrice * Number(variables.amount),
        alm: 'Clipfinance',
        strategy: variables.pool.type,
      })
    },
  })
}

/**
 * Hook to fetch Clip pool range information
 */
export function useClipPoolRange(strategy?: Pool) {
  return useQuery({
    queryKey: ['clip', 'range', strategy?.address],
    queryFn: async () => {
      if (!strategy?.address) return null

      const [tickLower, tickUpper] = await readContract(wagmiConfig, {
        address: strategy.address as Address,
        abi: clipHypervisorAbi,
        functionName: 'getPositionTicks',
      })

      return {
        type: strategy.title,
        title: strategy.title,
        address: strategy.address,
        tickLower,
        tickUpper,
      }
    },
    enabled: Boolean(strategy?.address),
  })
}
