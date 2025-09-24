import { computeCustomPoolAddress, computePoolAddress, Pool, Position, Token } from '@cryptoalgebra/custom-pools-sdk'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { Address, parseUnits } from 'viem'
import { useAccount, useChainId, useReadContract, useReadContracts } from 'wagmi'

import { NATIVE_CURRENCY } from '@/config'
import CONTRACTS, { ContractName } from '@/config/contracts'
import { CACHE_DURATION } from '@/config/integral/constants'
import { ZERO_ADDRESS } from '@/constant'
import { algebraPoolAbi, integralNonfungiblePositionManagerAbi } from '@/constant/abi'
import { useNativePriceQuery, usePoolFeeDataQuery } from '@/graphql/generated/graphql'
import { trackCollectIntegralFees } from '@/lib/tracking/tracking'
import { useApproveToken, useWrapNativeToken } from '@/state/assets/hooks'
import { checkTokenAllowance } from '@/state/assets/queries'
import { useClients } from '@/state/integral/graphql/useClients'
import { useIntegralPool, usePool } from '@/state/integral/pools/hooks'

import { createUncheckedPosition } from './createUncheckedPosition'
import { collectIntegralFees, increaseLiquidityIntegral, removeLiquidityIntegral } from './mutations'
import { fetchIntegralPosition, getPositionAPR, getPositionFees } from './queries'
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
const formatLiquidityUSD = (position: Position, pool: IntegralPool, nativePrice: string) => {
  if (!pool) return 0
  const amount0USD =
    Number(position.amount0.toSignificant()) * (Number(pool.token0.derivedMatic) * (Number(nativePrice) || 0))
  const amount1USD =
    Number(position.amount1.toSignificant()) * (Number(pool.token1.derivedMatic) * (Number(nativePrice) || 0))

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

  const liquidity = useReadContract({
    abi: algebraPoolAbi,
    address: pool?.id,
    functionName: 'liquidity',
    chainId,
    // Only attempt to read when we have a valid pool address
    // (prevents first-render crashes when pool is undefined)
    query: { enabled: Boolean(pool?.id) },
  })
  const basePositions = useMemo(() => {
    if (!pool || !positions || !poolEntity) return []

    return positions.map(position => {
      // Calculate position values
      const uncheckedPosition = createUncheckedPosition(
        poolEntity,
        position.liquidity,
        position.tickLower,
        position.tickUpper,
      )
      const liquidityUSD = formatLiquidityUSD(uncheckedPosition, pool, nativePrice)
      const feesUSD = calculateFeesUSD(position, pool)
      const apr = getPositionAPR(uncheckedPosition, pool, poolFeeData?.poolDayDatas, nativePrice, liquidity.data)
      const inRange = isPositionInRange(position, pool)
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
        uncheckedPosition,
      }
    })
  }, [pool, positions, poolEntity, liquidity.data, poolFeeData?.poolDayDatas, nativePrice])
  const positionIds = useMemo(() => basePositions.map(p => p.id).sort(), [basePositions])

  const { data: fees } = useQuery({
    queryKey: ['position-fees', chainId, positionIds.join(',')],
    queryFn: async () =>
      Promise.all(
        basePositions.map(p =>
          getPositionFees(p.pool, p.uncheckedPosition?.pool, p.owner, Number(p.id), chainId, nativePrice!),
        ),
      ),
    enabled: !!basePositions.length && !!nativePrice,
    staleTime: 60_000,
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
      pool: Pool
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
