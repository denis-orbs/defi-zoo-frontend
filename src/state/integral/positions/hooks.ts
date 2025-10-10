/* eslint-disable import/no-cycle */
import {
  computeCustomPoolAddress,
  computePoolAddress,
  CurrencyAmount,
  INITIAL_POOL_FEE,
  Percent,
  Pool as CustomPool,
  Position,
  Token,
  unwrappedToken,
} from '@cryptoalgebra/custom-pools-sdk'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Address, parseUnits } from 'viem'
import { useAccount, useChainId, useReadContracts } from 'wagmi'

import { NATIVE_CURRENCY } from '@/config'
import CONTRACTS, { ContractName } from '@/config/contracts'
import { CACHE_DURATION } from '@/config/integral/constants'
import { ZERO_ADDRESS } from '@/constant'
import { integralNonfungiblePositionManagerAbi } from '@/constant/abi'
import { useNativePriceQuery, usePoolFeeDataQuery } from '@/graphql/generated/graphql'
import { useCurrency as useCurrencyFusion } from '@/hooks/fusion/Tokens'
import { useCurrencyBalance } from '@/hooks/fusion/useCurrencyBalances'
import { useCurrency } from '@/hooks/integral/useCurrency'
import { JSBI, NATIVE_WRAPPED } from '@/lib/sdk'
import { trackCollectIntegralFees } from '@/lib/tracking/tracking'
import { useApproveToken, useWrapNativeToken } from '@/state/assets/hooks'
import { checkTokenAllowance } from '@/state/assets/queries'
import { useClients } from '@/state/integral/graphql/useClients'
import { useIntegralPool, useIntegralSubgraphPool, usePool } from '@/state/integral/pools/hooks'
import { Pool } from '@/state/pools'
import { Field } from '@/stateV1/fusion/actions'
import { useSettings } from '@/stateV1/settings/hooks'

import { createUncheckedPosition } from './createUncheckedPosition'
import { collectIntegralFees, increaseLiquidityIntegral, removeLiquidityIntegral } from './mutations'
import { fetchIntegralPosition, getPositionAPR, getPositionFees } from './queries'
import { useDerivedMintInfo } from '../pools/mintStore'
import {
  brandPosition,
  FormattedIntegralPosition,
  IntegralPool,
  IntegralPosition,
  IntegralPositionsResult,
} from '../types'

/**
 * Hook to fetch user's Integral positions
 */
export function useIntegralPositions(): IntegralPositionsResult {
  const { address: account } = useAccount()
  const chainId = useChainId()

  // First, get the number of positions
  const { data: balanceData } = useReadContracts({
    contracts: account
      ? // @ts-ignore
        [
          {
            address: CONTRACTS[ContractName.AlgebraIntegralPositionManager][chainId],
            abi: integralNonfungiblePositionManagerAbi,
            functionName: 'balanceOf',
            args: [account],
          },
        ]
      : [],
    query: {
      enabled: !!account,
    },
  })

  const balance = balanceData?.[0]?.result

  // Then, get all token IDs
  const tokenIdCalls = useMemo(() => {
    if (!account || !balance) return []

    return Array.from({ length: Number(balance) }, (_, i) => ({
      address: CONTRACTS[ContractName.AlgebraIntegralPositionManager][chainId] as Address,
      abi: integralNonfungiblePositionManagerAbi,
      functionName: 'tokenOfOwnerByIndex' as const,
      args: [account, BigInt(i)] as const,
    }))
  }, [account, balance, chainId])

  const { data: tokenIdData } = useReadContracts({
    contracts: tokenIdCalls as any,
  })

  const tokenIds = useMemo(() => {
    if (!tokenIdData) return []
    return tokenIdData.map(result => result.result).filter((id): id is bigint => id !== undefined)
  }, [tokenIdData])

  // Finally, get position details for each token ID
  const positionCalls = useMemo(
    () =>
      tokenIds.map(tokenId => ({
        address: CONTRACTS[ContractName.AlgebraIntegralPositionManager][chainId] as Address,
        abi: integralNonfungiblePositionManagerAbi,
        functionName: 'positions' as const,
        args: [tokenId] as const,
      })),
    [tokenIds, chainId],
  )

  const {
    data: positionData,
    isLoading,
    refetch,
  } = useReadContracts({
    contracts: positionCalls as any,
  })

  const positions = useMemo(() => {
    if (!positionData || !tokenIds.length) return []

    return positionData
      .map((result: any, index) => {
        if (!result?.result) return null

        const positionResult = result.result as any
        const [
          // eslint-disable-next-line unused-imports/no-unused-vars
          nonce,
          // eslint-disable-next-line unused-imports/no-unused-vars
          operator,
          token0,
          token1,
          deployer,
          tickLower,
          tickUpper,
          liquidity,
          feeGrowthInside0LastX128,
          feeGrowthInside1LastX128,
          tokensOwed0,
          tokensOwed1,
        ] = Array.isArray(positionResult) ? positionResult : Object.values(positionResult)

        const isBasePool = deployer === ZERO_ADDRESS

        const pool = (
          isBasePool
            ? computePoolAddress({
                tokenA: new Token(chainId, token0, 18),
                tokenB: new Token(chainId, token1, 18),
              })
            : computeCustomPoolAddress({
                tokenA: new Token(chainId, token0, 18),
                tokenB: new Token(chainId, token1, 18),
                customPoolDeployer: deployer,
              })
        ) as Address
        return brandPosition({
          tokenId: Number(tokenIds[index]),
          owner: account!,
          pool,
          token0,
          token1,
          tickLower: Number(tickLower),
          tickUpper: Number(tickUpper),
          liquidity: liquidity.toString(),
          feeGrowthInside0LastX128: feeGrowthInside0LastX128.toString(),
          feeGrowthInside1LastX128: feeGrowthInside1LastX128.toString(),
          tokensOwed0: tokensOwed0.toString(),
          tokensOwed1: tokensOwed1.toString(),
          depositedToken0: '0',
          depositedToken1: '0',
          withdrawnToken0: '0',
          withdrawnToken1: '0',
          collectedFeesToken0: '0',
          collectedFeesToken1: '0',
        })
      })
      .filter((position): position is IntegralPosition => position !== null)
  }, [positionData, tokenIds, account, chainId])

  return {
    positions,
    loading: isLoading,
    refetch: () => refetch(),
  }
}

/**
 * Hook to fetch a single Integral position by token ID
 */
export function useIntegralPosition(tokenId: number | string | undefined) {
  const chainId = useChainId()
  const { address: account } = useAccount()

  const query = useQuery<IntegralPosition | null, Error>({
    queryKey: ['integralPosition', chainId, tokenId, account],
    queryFn: async () => {
      if (!tokenId) return null
      const numericId = typeof tokenId === 'string' ? parseInt(tokenId, 10) : tokenId
      return fetchIntegralPosition({ chainId, tokenId: numericId })
    },
    enabled: Boolean(chainId && tokenId),
    staleTime: CACHE_DURATION.USER_POSITIONS * 1000,
  })

  return {
    position: query.data || null,
    loading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  }
}

/**
 * Hook to get user's positions for a specific pool
 */
export function useIntegralPositionsByPool(poolId: Address | undefined) {
  const { positions, loading, refetch } = useIntegralPositions()
  const poolPositions = useMemo(() => {
    if (!poolId) return []
    return positions.filter(position => position.pool.toLowerCase() === poolId.toLowerCase())
  }, [positions, poolId])

  return {
    positions: poolPositions,
    loading,
    refetch,
  }
}

// Helper functions
const formatLiquidityUSD = (position: Position, pool: Pool) => {
  if (!pool) return 0
  const amount0USD = Number(position.amount0.toSignificant()) * (Number(pool.token0.price) || 0)
  const amount1USD = Number(position.amount1.toSignificant()) * (Number(pool.token1.price) || 0)

  return amount0USD + amount1USD
}

function calculateFeesUSD(position: IntegralPosition, pool: IntegralPool): number {
  // Simplified calculation
  const token0Fees = parseFloat(position.collectedFeesToken0)
  const token1Fees = parseFloat(position.collectedFeesToken1)
  const token0Price = parseFloat(pool.token0Price)
  const token1Price = parseFloat(pool.token1Price)

  return token0Fees * token0Price + token1Fees * token1Price
}

function isPositionInRange(position: IntegralPosition, pool: IntegralPool): boolean {
  const currentTick = pool.tick
  return currentTick >= position.tickLower && currentTick <= position.tickUpper
}

/**
 * Hook to format positions with calculated values
 */
export function useFormattedIntegralPositions(poolId?: Address): FormattedIntegralPosition[] {
  const chainId = useChainId()
  const { pool } = useIntegralPool(poolId)
  const { pool: integralPool } = useIntegralSubgraphPool(poolId)
  const { positions } = useIntegralPositionsByPool(poolId)
  const { infoClient } = useClients()
  const { data: bundles } = useNativePriceQuery({ client: infoClient })
  const nativePrice = bundles?.bundles[0].maticPriceUSD
  const { data: poolFeeData } = usePoolFeeDataQuery({
    variables: {
      poolId: poolId?.toLowerCase() as Address,
    },
    client: infoClient,
  })
  const [, poolEntity] = usePool(poolId)

  const basePositions = useMemo(() => {
    if (!pool || !positions || !poolEntity || !integralPool) return []

    return positions.map(position => {
      // Calculate position values
      const uncheckedPosition = createUncheckedPosition(
        poolEntity,
        position.liquidity,
        position.tickLower,
        position.tickUpper,
      )
      const liquidityUSD = formatLiquidityUSD(uncheckedPosition, pool)
      const feesUSD = calculateFeesUSD(position, integralPool)
      const apr = getPositionAPR(
        uncheckedPosition,
        integralPool,
        poolFeeData?.poolDayDatas,
        nativePrice,
        Number(poolEntity.liquidity),
      )
      const inRange = isPositionInRange(position, integralPool)
      return {
        id: position.tokenId.toString(),
        owner: position.owner,
        pool,
        token0Amount: position.depositedToken0,
        token1Amount: position.depositedToken1,
        liquidityUSD,
        feesUSD,
        apr,
        inRange,
        integralPool: poolEntity,
        tickLower: position.tickLower,
        tickUpper: position.tickUpper,
        liquidity: position.liquidity,
        position,
        subgraphPool: integralPool,
        uncheckedPosition,
      }
    })
  }, [pool, positions, poolEntity, poolFeeData?.poolDayDatas, nativePrice, integralPool])
  const positionIds = useMemo(
    () =>
      basePositions
        .filter(p => p.liquidityUSD > 0)
        .map(p => p.id)
        .sort(),
    [basePositions],
  )

  const { data: fees } = useQuery({
    queryKey: ['position-fees', chainId, positionIds.join(',')],
    queryFn: async () =>
      Promise.all(
        basePositions
          .filter(p => p.liquidityUSD > 0)
          .map(p =>
            getPositionFees(p.subgraphPool, p.uncheckedPosition?.pool, p.owner, Number(p.id), chainId, nativePrice!),
          ),
      ),
    enabled: !!basePositions.length && !!nativePrice,
    staleTime: 300_000,
  })

  return useMemo(() => {
    if (!fees) return basePositions
    return basePositions.map(pos => {
      const f = fees.find(ff => ff.tokenId.toString() === pos.id)
      return { ...pos, fees: f }
    })
  }, [basePositions, fees])
}

export function useCollectIntegralFees() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { address: account } = useAccount()

  return useMutation({
    mutationFn: async ({
      tokenId,
      recipient,
      chainId,
    }: {
      poolId: Address
      tokenId: number
      recipient: Address
      chainId: number
      amount0: string
      amount1: string
      amountUSD: string
    }) => {
      if (!account || !chainId) throw new Error(t('Missing account or chainId'))

      const receipt = await collectIntegralFees({
        tokenId,
        recipient,
        chainId,
      })
      return receipt
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['integralPool', variables.chainId] })
      queryClient.invalidateQueries({ queryKey: ['integralPools', variables.chainId, account] })

      queryClient.invalidateQueries({
        queryKey: ['readContracts'],
      })
      queryClient.invalidateQueries({
        queryKey: ['position-fees'],
      })
      trackCollectIntegralFees({
        walletAddress: account as string,
        amount0: variables.amount0,
        amount1: variables.amount1,
        poolId: variables.poolId,
        contractAddress: CONTRACTS.algebraIntegralPositionManager[variables.chainId],
        amountUSD: variables.amountUSD,
      })
    },
  })
}

export function useRemoveLiquidityIntegral() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { address: account } = useAccount()

  return useMutation({
    mutationFn: async ({
      tokenId,
      liquidity,
      amount0Min,
      amount1Min,
      deadline,
      chainId,
    }: {
      tokenId: number
      liquidity: string
      amount0Min: string
      amount1Min: string
      deadline: number
      chainId: number
    }) => {
      if (!account || !chainId) throw new Error(t('Missing account or chainId'))

      return removeLiquidityIntegral({
        tokenId,
        liquidity,
        amount0Min,
        amount1Min,
        deadline,
        chainId,
        recipient: account,
      })
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['integralPool', variables.chainId] })
      queryClient.invalidateQueries({ queryKey: ['integralPools', variables.chainId, account] })

      queryClient.invalidateQueries({
        queryKey: ['readContracts'],
      })
    },
  })
}

export function useIncreaseLiquidityIntegral() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { address: account } = useAccount()
  const { mutateAsync: approve } = useApproveToken()
  const { mutateAsync: wrap } = useWrapNativeToken()

  return useMutation({
    mutationFn: async ({
      pool,
      tokenId,
      amount0Desired,
      amount1Desired,
      amount0Min,
      amount1Min,
      deadline,
      chainId,
      amountToWrap,
    }: {
      pool: CustomPool
      tokenId: number
      amount0Desired: string
      amount1Desired: string
      amount0Min: string
      amount1Min: string
      deadline: number
      chainId: number
      amountToWrap?: string
    }) => {
      if (!account || !chainId) throw new Error(t('Missing account or chainId'))

      const { token0, token1 } = pool
      const amount0Wei = parseUnits(amount0Desired, token0.decimals)
      const amount1Wei = parseUnits(amount1Desired, token1.decimals)
      const amountToWrapWei = amountToWrap ? parseUnits(amountToWrap, NATIVE_CURRENCY[chainId].decimals) : undefined

      if (amountToWrapWei) {
        await wrap({ amountWei: amountToWrapWei, chainId })
      }

      const isToken0Approved = await checkTokenAllowance({
        tokenAddress: token0.address as Address,
        spender: CONTRACTS.algebraIntegralPositionManager[chainId],
        amount: amount0Wei.toString(),
        owner: account,
      })

      const isToken1Approved = await checkTokenAllowance({
        tokenAddress: token1.address as Address,
        spender: CONTRACTS.algebraIntegralPositionManager[chainId],
        amount: amount1Wei.toString(),
        owner: account,
      })

      if (!isToken0Approved) {
        await approve({
          tokenAddress: token0.address as Address,
          spender: CONTRACTS.algebraIntegralPositionManager[chainId],
          amount: amount0Wei.toString(),
          symbol: token0.symbol,
        })
      }

      if (!isToken1Approved) {
        await approve({
          tokenAddress: token1.address as Address,
          spender: CONTRACTS.algebraIntegralPositionManager[chainId],
          amount: amount1Wei.toString(),
          symbol: token1.symbol,
        })
      }

      return increaseLiquidityIntegral({
        tokenId,
        amount0Desired: amount0Wei.toString(),
        amount1Desired: amount1Wei.toString(),
        amount0Min,
        amount1Min,
        deadline,
        chainId,
      })
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['integralPool', variables.chainId] })
      queryClient.invalidateQueries({ queryKey: ['integralPools', variables.chainId, account] })

      queryClient.invalidateQueries({
        queryKey: ['readContracts'],
      })
    },
  })
}

export function useIntegralIncreaseLiquidity(position: {
  id: number
  position: { token0: Address; token1: Address; pool: Address }
  uncheckedPosition?: Position
}) {
  const chainId = useChainId()
  const { deadline } = useSettings()
  const { mutateAsync: onIncreaseLiquidity, isPending, isSuccess } = useIncreaseLiquidityIntegral()

  const token0 = position.position?.token0
  const token1 = position.position?.token1

  const currencyA = useCurrency(token0)
  const currencyB = useCurrency(token1)

  const mintInfo = useDerivedMintInfo(
    currencyA,
    currencyB,
    position.position?.pool,
    INITIAL_POOL_FEE,
    currencyA,
    position.uncheckedPosition || undefined,
  )

  const slippageTolerance = new Percent(5, 1000) // 0.5%

  const amount0Desired = mintInfo.parsedAmounts?.[Field.CURRENCY_A]?.toExact() || ''
  const amount1Desired = mintInfo.parsedAmounts?.[Field.CURRENCY_B]?.toExact() || ''
  const amountA = mintInfo.parsedAmounts?.[Field.CURRENCY_A]
  const amountB = mintInfo.parsedAmounts?.[Field.CURRENCY_B]

  const amount0Min = amountA ? amountA.multiply(new Percent(1, 1).subtract(slippageTolerance)).quotient.toString() : ''
  const amount1Min = amountB ? amountB.multiply(new Percent(1, 1).subtract(slippageTolerance)).quotient.toString() : ''

  // balances
  const wrappedNativeBalance = useCurrencyBalance(NATIVE_WRAPPED[chainId])
  const nativeCurrency = useCurrencyFusion(NATIVE_CURRENCY[chainId]?.symbol)
  const nativeCurrencyBalance = useCurrencyBalance(nativeCurrency)

  const isToken0Native =
    mintInfo.pool?.token0?.isNative ||
    mintInfo.pool?.token0?.address?.toLowerCase() === NATIVE_WRAPPED[chainId]?.address?.toLowerCase()
  const isToken1Native =
    mintInfo.pool?.token1?.isNative ||
    mintInfo.pool?.token1?.address?.toLowerCase() === NATIVE_WRAPPED[chainId]?.address?.toLowerCase()

  const amountToWrap = useMemo(() => {
    if (!wrappedNativeBalance || !nativeCurrencyBalance) return '0'
    let toWrapTotal = JSBI.BigInt(0)
    let wrappedAvailable = wrappedNativeBalance.numerator
    const decimals = NATIVE_CURRENCY[chainId]?.decimals || 18

    const calcWrapNeeded = (requested: any) => {
      const requestedWei = JSBI.BigInt(requested.numerator.toString())
      if (JSBI.lessThanOrEqual(requestedWei, wrappedAvailable)) {
        wrappedAvailable = JSBI.subtract(wrappedAvailable, requestedWei)
        return JSBI.BigInt(0)
      }
      const deficit = JSBI.subtract(requestedWei, wrappedAvailable)
      wrappedAvailable = JSBI.BigInt(0)
      return JSBI.greaterThan(deficit, nativeCurrencyBalance.numerator) ? nativeCurrencyBalance.numerator : deficit
    }

    if (isToken0Native && amountA) toWrapTotal = JSBI.add(toWrapTotal, calcWrapNeeded(amountA))
    if (isToken1Native && amountB) toWrapTotal = JSBI.add(toWrapTotal, calcWrapNeeded(amountB))

    if (JSBI.greaterThan(toWrapTotal, JSBI.BigInt(0))) {
      return (Number(toWrapTotal.toString()) / 10 ** decimals).toString()
    }

    return '0'
  }, [amountA, amountB, isToken0Native, isToken1Native, wrappedNativeBalance, nativeCurrencyBalance, chainId])

  const balanceToken0 = useCurrencyBalance(currencyA)
  const balanceToken1 = useCurrencyBalance(currencyB)

  const hasEnoughBalance = useMemo(() => {
    if (!amountA && !amountB) return false
    let ok = true
    if (amountA) {
      if (isToken0Native) {
        const totalAvailable = JSBI.add(
          wrappedNativeBalance?.numerator || JSBI.BigInt(0),
          nativeCurrencyBalance?.numerator || JSBI.BigInt(0),
        )
        if (JSBI.lessThan(totalAvailable, JSBI.BigInt(amountA.numerator.toString()))) ok = false
      } else if (balanceToken0 && JSBI.lessThan(balanceToken0.numerator, JSBI.BigInt(amountA.numerator.toString()))) {
        ok = false
      }
    }
    if (amountB) {
      if (isToken1Native) {
        const totalAvailable = JSBI.add(
          wrappedNativeBalance?.numerator || JSBI.BigInt(0),
          nativeCurrencyBalance?.numerator || JSBI.BigInt(0),
        )
        if (JSBI.lessThan(totalAvailable, JSBI.BigInt(amountB.numerator.toString()))) ok = false
      } else if (balanceToken1 && JSBI.lessThan(balanceToken1.numerator, JSBI.BigInt(amountB.numerator.toString()))) {
        ok = false
      }
    }
    return ok
  }, [
    amountA,
    amountB,
    isToken0Native,
    isToken1Native,
    wrappedNativeBalance,
    nativeCurrencyBalance,
    balanceToken0,
    balanceToken1,
  ])

  const hasEnteredAmounts = useMemo(() => Boolean(amountA || amountB), [amountA, amountB])

  const validationMessage = useMemo(() => {
    if (!hasEnteredAmounts) return 'Enter token amount'
    if (!hasEnoughBalance) return 'Insufficient Balance'
    return ''
  }, [hasEnteredAmounts, hasEnoughBalance])

  const increaseLiquidity = () =>
    onIncreaseLiquidity({
      pool: mintInfo.pool,
      tokenId: Number(position.id),
      amount0Desired,
      amount1Desired,
      amount0Min,
      amount1Min,
      deadline,
      chainId,
      amountToWrap,
    })

  return {
    currencyA,
    currencyB,
    mintInfo,
    hasEnoughBalance,
    hasEnteredAmounts,
    validationMessage,
    isPending,
    isSuccess,
    increaseLiquidity,
  }
}

export function useIntegralRemoveLiquidity(position: FormattedIntegralPosition) {
  const chainId = useChainId()
  const { deadline } = useSettings()
  const [percent, setPercent] = useState(0)
  const { mutateAsync: onIntegralRemove, isPending, isSuccess } = useRemoveLiquidityIntegral()

  const data = useMemo(() => {
    const liquidityPercentage = new Percent(percent, 100)

    const liquidity = position.uncheckedPosition?.liquidity
      ? liquidityPercentage.multiply(position.uncheckedPosition.liquidity).quotient
      : undefined

    const discountedAmount0 = position.uncheckedPosition
      ? liquidityPercentage.multiply(position.uncheckedPosition.amount0.quotient).quotient
      : undefined
    const discountedAmount1 = position.uncheckedPosition
      ? liquidityPercentage.multiply(position.uncheckedPosition.amount1.quotient).quotient
      : undefined

    const liquidityValue0 = discountedAmount0
      ? CurrencyAmount.fromRawAmount(unwrappedToken(position.uncheckedPosition.pool.token0), discountedAmount0)
      : undefined
    const liquidityValue1 = discountedAmount1
      ? CurrencyAmount.fromRawAmount(unwrappedToken(position.uncheckedPosition.pool.token1), discountedAmount1)
      : undefined

    const slippageTolerance = new Percent(5, 1000)
    const amount0Min = liquidityValue0
      ? liquidityValue0.multiply(new Percent(1, 1).subtract(slippageTolerance)).quotient
      : undefined
    const amount1Min = liquidityValue1
      ? liquidityValue1.multiply(new Percent(1, 1).subtract(slippageTolerance)).quotient
      : undefined

    return { liquidityPercentage, liquidityValue0, liquidityValue1, liquidity, amount0Min, amount1Min }
  }, [percent, position.uncheckedPosition])

  const removeLiquidity = () => {
    if (data.liquidity && data.liquidityValue0 && data.liquidityValue1 && data.amount0Min && data.amount1Min) {
      return onIntegralRemove({
        tokenId: Number(position.id),
        liquidity: data.liquidity.toString(),
        amount0Min: data.amount0Min.toString(),
        amount1Min: data.amount1Min.toString(),
        deadline,
        chainId,
      })
    }
  }

  // Reset al terminar
  useEffect(() => {
    if (isSuccess) setPercent(0)
  }, [isSuccess])

  return {
    percent,
    setPercent,
    data,
    removeLiquidity,
    isPending,
    isSuccess,
  }
}
