import { useMutation, useQueryClient } from '@tanstack/react-query'
import { readContract } from '@wagmi/core'
import { Address, formatUnits, maxUint256, parseUnits } from 'viem'
import { useAccount, useChainId } from 'wagmi'

import { gammaHypervisorAbi } from '@/constant/abi/fusion'
import { useApproveToken, useWrapNativeToken } from '@/state/assets/hooks'
import { checkTokenAllowance } from '@/state/assets/queries'
import { useGaugeStake } from '@/state/pools/hooks'
import { Pool } from '@/state/pools/types'
import { addLiquidityToSteerPool, removeLiquidityFromSteerPool } from '@/state/steer/mutations'
import { wagmiConfig } from '@/wallets/rainbowkit'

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

      const amount0Wei = parseUnits(amount0, pool.token0.decimals).toString()
      const amount1Wei = parseUnits(amount1, pool.token1.decimals).toString()
      const amountToWrapWei = amountToWrap ? parseUnits(amountToWrap, pool.token0.decimals).toString() : undefined

      if (amountToWrapWei) {
        await wrap({ amountWei: BigInt(amountToWrapWei), chainId })
      }

      const isToken0Approved = await checkTokenAllowance({
        tokenAddress: pool.token0.address as Address,
        spender: pool.address,
        amount: amount0Wei,
        owner: account,
      })

      const isToken1Approved = await checkTokenAllowance({
        tokenAddress: pool.token1.address as Address,
        spender: pool.address,
        amount: amount1Wei,
        owner: account,
      })

      if (!isToken0Approved) {
        await approve({
          tokenAddress: pool.token0.address as Address,
          spender: pool.address,
          amount: maxUint256.toString(),
          symbol: pool.token0.symbol,
        })
      }

      if (!isToken1Approved) {
        await approve({
          tokenAddress: pool.token1.address as Address,
          spender: pool.address,
          amount: maxUint256.toString(),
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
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
    },
  })
}

export function useSteerRemove() {
  const queryClient = useQueryClient()
  const { address: account } = useAccount()
  const chainId = useChainId()

  return useMutation({
    mutationFn: async ({ pool, amount }: { pool: Pool; amount: string }) => {
      if (!account || !chainId) throw new Error('Missing account or chainId')

      const amountWei = parseUnits(amount, 18)

      return removeLiquidityFromSteerPool({
        pool,
        amountWei: amountWei.toString(),
        account,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
      queryClient.invalidateQueries({ queryKey: ['allRewards'] })
    },
  })
}
