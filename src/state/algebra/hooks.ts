import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Address, maxUint256, parseUnits } from 'viem'
import { useAccount, useChainId } from 'wagmi'

import { CONTRACTS, NATIVE_CURRENCY } from '@/config'
import { Pool, Position } from '@/lib/fusion-sdk'
import { fetchPrice } from '@/lib/helper'
import { Currency, Percent, Token } from '@/lib/sdk'
import { trackLiquidity } from '@/lib/tracking/tracking'
import { useApproveToken, useAssets, useWrapNativeToken } from '@/state/assets/hooks'
import { checkTokenAllowance } from '@/state/assets/queries'
import { fetchUserIntegralPositions } from '@/state/integral/positions/queries'

import {
  addLiquidityToAlgebraPool,
  burnAlgebraPosition,
  claimAlgebraFees,
  increaseLiquidityInAlgebraPool,
  removeLiquidityFromAlgebraPool,
} from './mutations'
import { fetchUserManualPositions } from './queries'

/**
 * @i18n
 * Missing account or chainId
 */

/**
 * Hook for depositing into an Algebra pool
 * Handles token wrapping and deposit
 */
export function useAlgebraDeposit() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { address: account } = useAccount()
  const chainId = useChainId()
  const { mutateAsync: approve } = useApproveToken()
  const { mutateAsync: wrap } = useWrapNativeToken()
  const { data: baseAssets } = useAssets()

  return useMutation({
    mutationFn: async ({
      pool,
      // eslint-disable-next-line unused-imports/no-unused-vars
      currencyA,
      // eslint-disable-next-line unused-imports/no-unused-vars
      currencyB,
      amount0,
      amount1,
      amountToWrap,
      position,
      slippage,
      deadline,
      useNative,
      createPool,
    }: {
      pool: Pool
      currencyA: Token
      currencyB: Token
      amount0: string
      amount1: string
      amountToWrap?: string
      position: Position
      slippage: number
      deadline: number
      useNative?: Currency | undefined
      createPool?: boolean
    }) => {
      if (!account || !chainId) throw new Error(t('Missing account or chainId'))

      const token0 = pool?.token0 ?? currencyA
      const token1 = pool?.token1 ?? currencyB
      // Convert amounts to wei
      const amount0Wei = parseUnits(amount0, token0.decimals)
      const amount1Wei = parseUnits(amount1, token1.decimals)
      const amountToWrapWei = amountToWrap ? parseUnits(amountToWrap, NATIVE_CURRENCY[chainId].decimals) : undefined

      // Handle wrapping if needed
      if (amountToWrapWei) {
        await wrap({ amountWei: amountToWrapWei, chainId })
      }

      // Check token allowances
      const isToken0Approved = await checkTokenAllowance({
        tokenAddress: token0.address as Address,
        spender: CONTRACTS.nonfungiblePositionManager[chainId],
        amount: amount0Wei.toString(),
        owner: account,
      })

      const isToken1Approved = await checkTokenAllowance({
        tokenAddress: token1.address as Address,
        spender: CONTRACTS.nonfungiblePositionManager[chainId],
        amount: amount1Wei.toString(),
        owner: account,
      })

      // Approve tokens if needed
      if (!isToken0Approved) {
        await approve({
          tokenAddress: token0.address as Address,
          spender: CONTRACTS.nonfungiblePositionManager[chainId],
          amount: maxUint256.toString(),
          symbol: token0.symbol,
        })
      }

      if (!isToken1Approved) {
        await approve({
          tokenAddress: token1.address as Address,
          spender: CONTRACTS.nonfungiblePositionManager[chainId],
          amount: maxUint256.toString(),
          symbol: token1.symbol,
        })
      }

      return addLiquidityToAlgebraPool({
        position,
        slippage,
        recipient: account,
        deadline,
        useNative,
        createPool,
        chainId,
      })
    },
    onMutate: variables => {
      const price0 = Number(fetchPrice(variables.currencyA.address, baseAssets) ?? 0)
      const price1 = Number(fetchPrice(variables.currencyB.address, baseAssets) ?? 0)
      const amountUSD = price0 * Number(variables.amount0) + price1 * Number(variables.amount1)
      return { amountUSD }
    },
    onSuccess: (data, variables, context) => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['positions'] })
      queryClient.invalidateQueries({ queryKey: ['algebra'] })

      trackLiquidity({
        add: true,
        walletAddress: account as string,
        amount0: variables.amount0,
        amount1: variables.amount1,
        currency: `${variables.position.pool.token0.symbol}/${variables.position.pool.token1.symbol}`,
        contractAddress: CONTRACTS.nonfungiblePositionManager[chainId],
        pool: `${variables.pool.token0.symbol}/${variables.pool.token1.symbol}`,
        alm: 'Algebra',
        strategy: 'Manual',
        amountUSD: context.amountUSD,
      })
    },
  })
}

/**
 * Hook for claiming fees from an Algebra position
 */
export function useAlgebraClaim() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { address: account } = useAccount()
  const chainId = useChainId()

  return useMutation({
    mutationFn: async ({
      tokenId,
      expectedCurrencyOwed0,
      expectedCurrencyOwed1,
    }: {
      tokenId: string
      expectedCurrencyOwed0: any
      expectedCurrencyOwed1: any
    }) => {
      if (!account || !chainId) throw new Error(t('Missing account or chainId'))

      return claimAlgebraFees({
        tokenId,
        expectedCurrencyOwed0,
        expectedCurrencyOwed1,
        recipient: account,
        chainId,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['positions'] })
      queryClient.invalidateQueries({ queryKey: ['algebra'] })
    },
  })
}

/**
 * Hook for removing liquidity from an Algebra position
 */
export function useAlgebraRemove() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { address: account } = useAccount()
  const chainId = useChainId()

  return useMutation({
    mutationFn: async ({
      tokenId,
      position,
      liquidityPercentage,
      slippage,
      deadline,
      expectedCurrencyOwed0,
      expectedCurrencyOwed1,
    }: {
      tokenId: string
      position: Position
      liquidityPercentage: Percent
      slippage: number
      deadline: number
      expectedCurrencyOwed0: any
      expectedCurrencyOwed1: any
    }) => {
      if (!account || !chainId) throw new Error(t('Missing account or chainId'))

      return removeLiquidityFromAlgebraPool({
        tokenId,
        position,
        liquidityPercentage,
        slippage,
        deadline,
        expectedCurrencyOwed0,
        expectedCurrencyOwed1,
        recipient: account,
        chainId,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['positions'] })
      queryClient.invalidateQueries({ queryKey: ['algebra'] })
    },
  })
}

/**
 * Hook for burning an Algebra position NFT
 */
export function useAlgebraBurn() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { address: account } = useAccount()
  const chainId = useChainId()

  return useMutation({
    mutationFn: async ({ tokenId }: { tokenId: string }) => {
      if (!account || !chainId) throw new Error(t('Missing account or chainId'))

      return burnAlgebraPosition({
        tokenId,
        recipient: account,
        chainId,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['positions'] })
      queryClient.invalidateQueries({ queryKey: ['algebra'] })
    },
  })
}

/**
 * Hook for increasing liquidity in an Algebra position
 */
export function useAlgebraIncrease() {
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
      position,
      tokenId,
      slippage,
      deadline,
      useNative,
    }: {
      pool: Pool
      amount0: string
      amount1: string
      amountToWrap?: string
      position: Position
      tokenId: string
      slippage: number
      deadline: number
      useNative?: Currency | undefined
    }) => {
      if (!account || !chainId) throw new Error(t('Missing account or chainId'))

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
        spender: CONTRACTS.nonfungiblePositionManager[chainId],
        amount: amount0Wei.toString(),
        owner: account,
      })

      const isToken1Approved = await checkTokenAllowance({
        tokenAddress: pool.token1.address as Address,
        spender: CONTRACTS.nonfungiblePositionManager[chainId],
        amount: amount1Wei.toString(),
        owner: account,
      })

      // Approve tokens if needed
      if (!isToken0Approved) {
        await approve({
          tokenAddress: pool.token0.address as Address,
          spender: CONTRACTS.nonfungiblePositionManager[chainId],
          amount: maxUint256.toString(),
          symbol: pool.token0.symbol,
        })
      }

      if (!isToken1Approved) {
        await approve({
          tokenAddress: pool.token1.address as Address,
          spender: CONTRACTS.nonfungiblePositionManager[chainId],
          amount: maxUint256.toString(),
          symbol: pool.token1.symbol,
        })
      }

      return increaseLiquidityInAlgebraPool({
        position,
        tokenId,
        slippage,
        deadline,
        useNative,
        recipient: account,
        chainId,
      })
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['positions'] })
      queryClient.invalidateQueries({ queryKey: ['algebra'] })
    },
  })
}

/**
 * Hook to fetch user's manual Algebra positions
 */
export function useUserManualPositions() {
  const chainId = useChainId()
  const { address: account } = useAccount()
  const { data: assets } = useAssets()

  return useQuery({
    queryKey: ['algebra', 'manualPositions', chainId, account],
    queryFn: () =>
      fetchUserManualPositions({
        chainId,
        account,
        assets,
      }),
    enabled: Boolean(chainId && account && assets?.length),
    refetchInterval: 360_000, // Refetch after 6 minutes
  })
}

/**
 * Hook to fetch user's Integral Algebra positions (Integral NPM)
 */
export function useUserIntegralPositions() {
  const chainId = useChainId()
  const { address: account } = useAccount()
  const { data: assets } = useAssets()
  return useQuery({
    queryKey: ['algebra', 'integralManualPositions', chainId, account],
    queryFn: () =>
      fetchUserIntegralPositions({
        chainId,
        account,
        assets,
      }),
    enabled: Boolean(chainId && account && assets?.length),
    refetchInterval: 360_000,
  })
}
