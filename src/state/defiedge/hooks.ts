import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Address, formatUnits, maxUint256, parseUnits } from 'viem'
import { useAccount, useChainId } from 'wagmi'
import { readContract } from 'wagmi/actions'

import { defiedgeStrategyAbi } from '@/constant/abi/fusion'
import { useApproveToken, useWrapNativeToken } from '@/state/assets/hooks'
import { checkTokenAllowance } from '@/state/assets/queries'
import { useGaugeStake } from '@/state/pools'
import { Pool } from '@/state/pools/types'
import { startTransactionGroup } from '@/state/transactions/groups'
import { wagmiConfig } from '@/wallets/rainbowkit'

import { addLiquidityToDefiedgePool, removeLiquidityFromDefiedgePool } from './mutations'
import { fetchDefiedgeStrategyInfo } from './queries'

/**
 * Hook for depositing into a Defiedge pool
 * Handles token wrapping and deposit
 */
export function useDefiedgeDeposit() {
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

      // Convert amounts to wei
      const amount0Wei = parseUnits(amount0, pool.token0.decimals)
      const amount1Wei = parseUnits(amount1, pool.token1.decimals)
      const amountToWrapWei = amountToWrap ? parseUnits(amountToWrap, pool.token0.decimals) : undefined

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

      return addLiquidityToDefiedgePool({
        pool,
        amount0Wei,
        amount1Wei,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
    },
  })
}

/**
 * Hook to add liquidity to Defiedge pool and stake LP tokens
 * Combines deposit and stake operations
 */
export function useDefiedgeAddAndStake() {
  const { address: account } = useAccount()
  const { mutateAsync: deposit } = useDefiedgeDeposit()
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
      const depositReceipt = await deposit({
        pool,
        amount0,
        amount1,
        amountToWrap,
      })

      // Get LP balance
      const lpBalance = await readContract(wagmiConfig, {
        address: pool.address,
        abi: defiedgeStrategyAbi,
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
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
    },
  })
}

/**
 * Hook for removing liquidity from a Defiedge pool
 */
export function useDefiedgeRemove() {
  const queryClient = useQueryClient()
  const { address: account } = useAccount()
  const chainId = useChainId()

  return useMutation({
    mutationFn: async ({ pool, amount }: { pool: Pool; amount: string }) => {
      if (!account || !chainId) throw new Error('Missing account or chainId')

      const amountWei = parseUnits(amount, 18)

      return removeLiquidityFromDefiedgePool({
        pool,
        amountWei,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['pools'] })
      queryClient.invalidateQueries({ queryKey: ['allRewards'] })
    },
  })
}

/**
 * Hook to fetch Defiedge strategy information
 */
export function useDefiedgeStrategyInfo(pool?: Pool) {
  return useQuery({
    queryKey: ['defiedge', 'info', pool?.address],
    queryFn: () => {
      if (!pool) return null
      return fetchDefiedgeStrategyInfo({ pool })
    },
    enabled: Boolean(pool),
  })
}
