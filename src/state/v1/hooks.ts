import { useMutation, useQueryClient } from '@tanstack/react-query'
import { readContract } from '@wagmi/core'
import { Address, erc20Abi, formatUnits, maxUint256, parseUnits } from 'viem'
import { useAccount, useChainId } from 'wagmi'

import { CONTRACTS } from '@/config'
import { useApproveToken, useWrapNativeToken } from '@/state/assets/hooks'
import { checkTokenAllowance } from '@/state/assets/queries'
import { Pair } from '@/state/pairs'
import { useGaugeStake } from '@/state/pools'
import { Pool } from '@/state/pools/types'
import { startTransactionGroup } from '@/state/transactions/groups'
import { wagmiConfig } from '@/wallets/rainbowkit'

import { addLiquidityToV1Pool, claimV1Fees, removeLiquidityFromV1Pool } from './mutations'

/**
 * Hook for adding liquidity to V1 pool
 * Handles approvals, wrapping, and deposit
 */
export function useV1Add() {
  const queryClient = useQueryClient()
  const { address: account } = useAccount()
  const chainId = useChainId()
  const { mutateAsync: approve } = useApproveToken()
  const { mutateAsync: wrap } = useWrapNativeToken()

  return useMutation({
    mutationFn: async ({
      firstAsset,
      secondAsset,
      firstAmount,
      secondAmount,
      isStable,
      slippage,
      deadline,
      amountToWrap,
    }: {
      firstAsset: any
      secondAsset: any
      firstAmount: string
      secondAmount: string
      isStable: boolean
      slippage: number
      deadline: number
      amountToWrap?: string
    }) => {
      if (!account || !chainId) throw new Error('Missing account or chainId')

      // Handle native token wrapping if needed
      if (amountToWrap) {
        const amountToWrapWei = parseUnits(amountToWrap, 18)
        await wrap({ amountWei: amountToWrapWei, chainId })
      }

      // Check and handle approvals for non-ETH tokens
      if (!firstAsset.isNative) {
        const amount0Wei = parseUnits(firstAmount, firstAsset.decimals)
        const isFirstApproved = await checkTokenAllowance({
          tokenAddress: firstAsset.address as Address,
          spender: CONTRACTS.solidlyRouter[chainId],
          amount: amount0Wei.toString(),
          owner: account,
        })

        if (!isFirstApproved) {
          await approve({
            tokenAddress: firstAsset.address as Address,
            spender: CONTRACTS.solidlyRouter[chainId],
            amount: maxUint256.toString(),
            symbol: firstAsset.symbol,
          })
        }
      }

      if (!secondAsset.isNative) {
        const amount1Wei = parseUnits(secondAmount, secondAsset.decimals)
        const isSecondApproved = await checkTokenAllowance({
          tokenAddress: secondAsset.address as Address,
          spender: CONTRACTS.solidlyRouter[chainId],
          amount: amount1Wei.toString(),
          owner: account,
        })

        if (!isSecondApproved) {
          await approve({
            tokenAddress: secondAsset.address as Address,
            spender: CONTRACTS.solidlyRouter[chainId],
            amount: maxUint256.toString(),
            symbol: secondAsset.symbol,
          })
        }
      }

      return addLiquidityToV1Pool({
        firstAsset,
        secondAsset,
        firstAmount,
        secondAmount,
        isStable,
        slippage,
        deadline,
        recipient: account,
        chainId,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
      queryClient.invalidateQueries({ queryKey: ['v1Pools'] })
    },
  })
}

/**
 * Hook for adding liquidity and staking in V1 pool
 */
export function useV1AddAndStake() {
  const { mutateAsync: add } = useV1Add()
  const { mutateAsync: stake } = useGaugeStake()
  const queryClient = useQueryClient()
  const { address: account } = useAccount()

  return useMutation({
    mutationFn: async ({
      pool,
      firstAsset,
      secondAsset,
      firstAmount,
      secondAmount,
      isStable,
      slippage,
      deadline,
      amountToWrap,
    }: {
      pool: Pool
      firstAsset: any
      secondAsset: any
      firstAmount: string
      secondAmount: string
      isStable: boolean
      slippage: number
      deadline: number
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

      await add({
        firstAsset,
        secondAsset,
        firstAmount,
        secondAmount,
        isStable,
        slippage,
        deadline,
        amountToWrap,
      })

      // Get LP balance after adding liquidity
      const lpBalance = await readContract(wagmiConfig, {
        address: pool.address,
        abi: erc20Abi,
        functionName: 'balanceOf',
        args: [account],
      })

      if (!lpBalance) {
        throw new Error('Failed to get LP balance')
      }

      // Then stake the LP tokens
      const stakeReceipt = await stake({
        pool,
        amount: formatUnits(lpBalance, 18),
      })

      return stakeReceipt
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
      queryClient.invalidateQueries({ queryKey: ['v1Pools'] })
      queryClient.invalidateQueries({ queryKey: ['gauges'] })
    },
  })
}

/**
 * Hook for removing liquidity from V1 pool
 */
export function useV1Remove() {
  const queryClient = useQueryClient()
  const { address: account } = useAccount()
  const chainId = useChainId()
  const { mutateAsync: approve } = useApproveToken()

  return useMutation({
    mutationFn: async ({
      pair,
      withdrawAmount,
      slippage,
      deadline,
      firstAmount,
      secondAmount,
    }: {
      pair: Pair
      withdrawAmount: string
      slippage: number
      deadline: number
      firstAmount: string
      secondAmount: string
    }) => {
      if (!account || !chainId) throw new Error('Missing account or chainId')

      // Check LP token allowance
      const isApproved = await checkTokenAllowance({
        tokenAddress: pair.address as Address,
        spender: CONTRACTS.solidlyRouter[chainId],
        amount: parseUnits(withdrawAmount, 18).toString(),
        owner: account,
      })

      if (!isApproved) {
        await approve({
          tokenAddress: pair.address as Address,
          spender: CONTRACTS.solidlyRouter[chainId],
          amount: maxUint256.toString(),
          symbol: pair.symbol,
        })
      }

      return removeLiquidityFromV1Pool({
        pair,
        withdrawAmount,
        slippage,
        deadline,
        firstAmount,
        secondAmount,
        recipient: account,
        chainId,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
      queryClient.invalidateQueries({ queryKey: ['v1Pools'] })
    },
  })
}

/**
 * Hook for claiming fees from V1 pool
 */
export function useV1ClaimFees() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ pair }: { pair: any }) =>
      claimV1Fees({
        pair,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
      queryClient.invalidateQueries({ queryKey: ['v1Pools'] })
    },
  })
}
