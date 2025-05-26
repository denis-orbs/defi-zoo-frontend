import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Address, formatUnits, parseUnits } from 'viem'
import { useAccount, useChainId } from 'wagmi'
import { readContract } from 'wagmi/actions'

import { NATIVE_CURRENCY } from '@/config'
import { gammaHypervisorAbi } from '@/constant/abi/fusion'
import { trackLiquidity } from '@/lib/tracking/tracking'
import { wagmiConfig } from '@/lib/wagmi'
import { useApproveToken, useWrapNativeToken } from '@/state/assets/hooks'
import { checkTokenAllowance } from '@/state/assets/queries'
import { useSmartStake } from '@/state/pools'
import { Pool } from '@/state/pools/types'
import { startTransactionGroup } from '@/state/transactions/groups'

import { addLiquidityToGammaPool, removeLiquidityFromGammaPool } from './mutations'
import { fetchGammaDepositAmount, fetchGammaPoolRange, fetchGammaV4PoolRange } from './queries'

/**
 * @i18n
 * Deposit {{symbol}} and stake in gauge
 * Adding liquidity to {{symbol}}
 */

/**
 * Hook for depositing into a Gamma pool
 * Handles token wrapping and deposit
 */
export function useGammaDeposit() {
  const { t } = useTranslation()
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
      if (!account || !chainId) throw new Error(t('Missing account or chainId'))

      // Convert amounts to wei
      const amount0Wei = parseUnits(amount0, pool.token0.decimals)
      const amount1Wei = parseUnits(amount1, pool.token1.decimals)
      const isToken0Native = pool.token0.isNative
      const isToken1Native = pool.token1.isNative
      const amountToWrapWei = amountToWrap ? parseUnits(amountToWrap, NATIVE_CURRENCY[chainId].decimals) : undefined

      // Handle wrapping if needed
      if (amountToWrapWei) {
        await wrap({ amountWei: amountToWrapWei, chainId })
      }

      // Check token allowances
      const isToken0Approved = isToken0Native
        ? true
        : await checkTokenAllowance({
            tokenAddress: pool.token0.address as Address,
            spender: pool.address,
            amount: amount0Wei.toString(),
            owner: account,
          })

      const isToken1Approved = isToken1Native
        ? true
        : await checkTokenAllowance({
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

      return addLiquidityToGammaPool({
        pool,
        amount0Wei,
        amount1Wei,
        account,
        chainId,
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
      queryClient.invalidateQueries({ queryKey: ['preMiningPools'] })
      trackLiquidity({
        add: true,
        walletAddress: account as string,
        amount0: variables.amount0,
        amount1: variables.amount1,
        currency: variables.pool.symbol,
        pool: variables.pool.symbol,
        contractAddress: variables.pool.address,
        alm: 'Gamma',
        strategy: variables.pool.type,
        amountUSD: context.amountUSD,
      })
    },
  })
}

/**
 * Hook to add liquidity to Gamma pool and stake LP tokens
 * Combines deposit and stake operations
 */
export function useGammaAddAndStake() {
  const { t } = useTranslation()
  const { address: account } = useAccount()
  const { mutateAsync: deposit } = useGammaDeposit()
  const { mutateAsync: stake } = useSmartStake()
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
        title: t('Deposit and Stake LP'),
        description: t('Deposit {{symbol}} and stake in gauge', { symbol: pool.symbol }),
        steps: [
          {
            title: t('Add Liquidity'),
            description: t('Adding liquidity to {{symbol}}', { symbol: pool.symbol }),
          },
          {
            title: t('Stake LP'),
            description: t('Staking LP tokens in gauge'),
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
        abi: gammaHypervisorAbi,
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
      queryClient.invalidateQueries({ queryKey: ['preMiningPools'] })
    },
  })
}

export function useGammaRemove() {
  const queryClient = useQueryClient()
  const { address: account } = useAccount()
  const chainId = useChainId()

  return useMutation({
    mutationFn: async ({ pool, amount }: { pool: Pool; amount: string }) => {
      if (!account || !chainId) throw new Error('Missing account or chainId')

      const amountWei = parseUnits(amount, 18)

      return removeLiquidityFromGammaPool({
        pool,
        amountWei,
        account,
        chainId,
      })
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
      queryClient.invalidateQueries({ queryKey: ['allRewards'] })
      queryClient.invalidateQueries({ queryKey: ['preMiningPools'] })
      trackLiquidity({
        remove: true,
        walletAddress: account,
        amount: variables.amount,
        currency: variables.pool.symbol,
        pool: variables.pool.symbol,
        contractAddress: variables.pool.address,
        amountUSD: variables.pool.lpPrice * Number(variables.amount),
        alm: 'Gamma',
        strategy: variables.pool.type,
      })
    },
  })
}

export function useGammaPoolRange(pool?: Pool) {
  return useQuery({
    queryKey: ['gamma', 'range', pool?.address],
    queryFn: () => {
      if (!pool) return null
      return pool.v4PoolId ? fetchGammaV4PoolRange({ pool }) : fetchGammaPoolRange({ pool })
    },
    enabled: Boolean(pool),
    refetchInterval: 10000, // Refetch every 10 seconds
  })
}

/**
 * Hook to get the optimal deposit amount for the paired token in a Gamma pool
 */
export function useGammaDepositAmount(pool?: Pool, inputAmount?: string, inputToken?: 'token0' | 'token1') {
  const chainId = useChainId()

  return useQuery({
    queryKey: ['gamma', 'depositAmount', pool?.address, inputAmount, inputToken],
    queryFn: async () => {
      if (!pool || !inputAmount || !inputToken || parseFloat(inputAmount) <= 0) return null

      const tokenAddress = inputToken === 'token0' ? pool.token0.address : pool.token1.address
      const tokenDecimals = inputToken === 'token0' ? pool.token0.decimals : pool.token1.decimals
      const amount = parseUnits(inputAmount, tokenDecimals)

      const result = await fetchGammaDepositAmount({
        pool,
        tokenAddress,
        amount,
        chainId,
      })

      if (!result) return null

      const [amountStart, amountEnd] = result
      const otherToken = inputToken === 'token0' ? 'token1' : 'token0'
      const otherTokenDecimals = inputToken === 'token0' ? pool.token1.decimals : pool.token0.decimals

      // Return the average of start and end as the recommended amount
      const recommendedAmount = formatUnits((amountStart + amountEnd) / 2n, otherTokenDecimals)

      return {
        [otherToken]: recommendedAmount,
      }
    },
    enabled: Boolean(pool && inputAmount && inputToken && parseFloat(inputAmount) > 0),
    staleTime: 30000, // 30 seconds
  })
}
