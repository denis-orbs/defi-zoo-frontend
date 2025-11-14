import { useMutation, useQueryClient } from '@tanstack/react-query'
import { readContract } from '@wagmi/core'
import { Address, erc20Abi, formatUnits, parseUnits } from 'viem'
import { useAccount, useChainId } from 'wagmi'

import { CONTRACTS } from '@/config'
import { LP_SUCCESS_AUTO_CLOSE, LP_SUCCESS_DESC, LP_SUCCESS_TITLE } from '@/constant/toastMessages'
import { successToast } from '@/lib/notify'
import { trackLiquidity } from '@/lib/tracking/tracking'
import { wagmiConfig } from '@/lib/wagmi'
import { useApproveToken, useWrapNativeToken } from '@/state/assets/hooks'
import { checkTokenAllowance } from '@/state/assets/queries'
import { Pair } from '@/state/pairs'
import { useGaugeStake } from '@/state/pools'
import { Pool } from '@/state/pools/types'
import { startTransactionGroup } from '@/state/transactions/groups'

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
            amount: amount0Wei.toString(),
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
            amount: amount1Wei.toString(),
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
    onMutate: variables => {
      const amountUSD =
        variables.firstAsset.price * Number(variables.firstAmount) +
        variables.secondAsset.price * Number(variables.secondAmount)
      const symbol = `${variables.isStable ? 'sAMM' : 'vAMM'}-${variables.firstAsset.symbol}/${variables.secondAsset.symbol}`
      return { amountUSD, symbol }
    },
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
      queryClient.invalidateQueries({ queryKey: ['v1Pools'] })
      trackLiquidity({
        add: true,
        walletAddress: account as string,
        amount0: variables.firstAmount,
        amount1: variables.secondAmount,
        currency: context.symbol,
        pool: context.symbol,
        contractAddress: CONTRACTS.solidlyRouter[chainId],
        alm: 'V1',
        strategy: variables.isStable ? 'Stable' : 'Volatile',
        amountUSD: context.amountUSD,
      })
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

      return { stakeReceipt }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
      queryClient.invalidateQueries({ queryKey: ['v1Pools'] })
      queryClient.invalidateQueries({ queryKey: ['gauges'] })
      successToast(LP_SUCCESS_TITLE, null, null, null, false, LP_SUCCESS_DESC, LP_SUCCESS_AUTO_CLOSE)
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
      const withdrawAmountWei = parseUnits(withdrawAmount, 18).toString()
      const isApproved = await checkTokenAllowance({
        tokenAddress: pair.address as Address,
        spender: CONTRACTS.solidlyRouter[chainId],
        amount: withdrawAmountWei,
        owner: account,
      })

      if (!isApproved) {
        await approve({
          tokenAddress: pair.address as Address,
          spender: CONTRACTS.solidlyRouter[chainId],
          amount: withdrawAmountWei,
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
    onMutate: variables => {
      const price0 = variables.pair.token0.price
      const price1 = variables.pair.token1.price
      const amountUSD = price0 * Number(variables.firstAmount) + price1 * Number(variables.secondAmount)
      return { amountUSD }
    },
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
      queryClient.invalidateQueries({ queryKey: ['v1Pools'] })
      trackLiquidity({
        remove: true,
        walletAddress: account,
        amount: variables.withdrawAmount,
        currency: variables.pair.symbol,
        pool: variables.pair.symbol,
        contractAddress: variables.pair.address,
        amountUSD: context.amountUSD,
        alm: 'V1',
        strategy: variables.pair.isStable ? 'Stable' : 'Volatile',
      })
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
