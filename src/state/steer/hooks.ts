import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { readContract } from '@wagmi/core'
import { Address, formatUnits, parseUnits } from 'viem'
import { useAccount, useChainId } from 'wagmi'

import { CONTRACTS, NATIVE_CURRENCY } from '@/config'
import { gammaHypervisorAbi } from '@/constant/abi/fusion'
import { LP_SUCCESS_AUTO_CLOSE, LP_SUCCESS_DESC, LP_SUCCESS_TITLE } from '@/constant/toastMessages'
import { successToast } from '@/lib/notify'
import { trackLiquidity } from '@/lib/tracking/tracking'
import { wagmiConfig } from '@/lib/wagmi'
import { useApproveToken, useWrapNativeToken } from '@/state/assets/hooks'
import { checkTokenAllowance } from '@/state/assets/queries'
import { useGaugeStake } from '@/state/pools/hooks'
import { Pool } from '@/state/pools/types'
import { addLiquidityToSteerPool, removeLiquidityFromSteerPool } from '@/state/steer/mutations'
import { fetchSteerPoolRange } from '@/state/steer/queries'
import { startTransactionGroup } from '@/state/transactions/groups'

/**
 * Hook for depositing into a Steer pool
 * Handles token wrapping and deposit
 */
export function useSteerDeposit() {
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
        spender: CONTRACTS.steerPeriphery[chainId],
        amount: amount0Wei.toString(),
        owner: account,
      })

      const isToken1Approved = await checkTokenAllowance({
        tokenAddress: pool.token1.address as Address,
        spender: CONTRACTS.steerPeriphery[chainId],
        amount: amount1Wei.toString(),
        owner: account,
      })

      // Approve tokens if needed
      if (!isToken0Approved) {
        await approve({
          tokenAddress: pool.token0.address as Address,
          spender: CONTRACTS.steerPeriphery[chainId],
          amount: amount0Wei.toString(),
          symbol: pool.token0.symbol,
        })
      }

      if (!isToken1Approved) {
        await approve({
          tokenAddress: pool.token1.address as Address,
          spender: CONTRACTS.steerPeriphery[chainId],
          amount: amount1Wei.toString(),
          symbol: pool.token1.symbol,
        })
      }

      return addLiquidityToSteerPool({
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
        alm: 'Steer',
        strategy: variables.pool.type,
        amountUSD: context.amountUSD,
      })
    },
  })
}

/**
 * Hook to add liquidity to Steer pool and stake LP tokens
 * Combines deposit and stake operations
 */
export function useSteerAddAndStake() {
  const { address: account } = useAccount()
  const { mutateAsync: deposit } = useSteerDeposit()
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
      const depositReceipt = await deposit({ pool, amount0, amount1, amountToWrap })

      // Get LP balance
      const lpBalance = await readContract(wagmiConfig, {
        address: pool.address,
        abi: gammaHypervisorAbi,
        functionName: 'balanceOf',
        args: [account],
      })

      // Stake LP tokens
      const stakeReceipt = await stake({ pool, amount: formatUnits(lpBalance, 18) })

      return {
        depositReceipt,
        stakeReceipt,
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
      successToast(LP_SUCCESS_TITLE, null, null, null, false, LP_SUCCESS_DESC, LP_SUCCESS_AUTO_CLOSE)
    },
  })
}

export function useSteerRemove() {
  const queryClient = useQueryClient()
  const { address: account } = useAccount()
  const chainId = useChainId()

  return useMutation({
    mutationFn: async ({ pool, amount }: { pool: any; amount: string }) => {
      if (!account || !chainId) throw new Error('Missing account or chainId')

      return removeLiquidityFromSteerPool({
        pool,
        amount, // Pass amount directly, conversion happens in mutation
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
        alm: 'Steer',
        strategy: variables.pool.type,
      })
    },
  })
}

/**
 * Hook to add liquidity to Steer pool and stake LP tokens
 * Combines deposit and stake operations
 */
export function useSteerPoolRange(strategy?: Pool) {
  const chainId = useChainId()

  return useQuery({
    queryKey: ['steer', 'range', strategy?.address],
    queryFn: () => {
      if (!strategy) return null
      return fetchSteerPoolRange({ strategy, chainId })
    },
    enabled: Boolean(strategy?.address),
    refetchInterval: 10000,
  })
}
