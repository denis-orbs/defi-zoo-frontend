import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { Address } from 'viem'
import { useAccount, useChainId, useReadContracts } from 'wagmi'

import CONTRACTS, { ContractName } from '@/config/contracts'
import { CACHE_DURATION } from '@/config/integral/constants'
import { integralNonfungiblePositionManagerAbi } from '@/constant/abi/integral/nonfungiblePositionManager'

import { calculatePositionAPR, fetchIntegralPosition } from './queries'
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
          // eslint-disable-next-line unused-imports/no-unused-vars
          fee,
          tickLower,
          tickUpper,
          liquidity,
          feeGrowthInside0LastX128,
          feeGrowthInside1LastX128,
          tokensOwed0,
          tokensOwed1,
        ] = Array.isArray(positionResult) ? positionResult : Object.values(positionResult)

        return brandPosition({
          tokenId: Number(tokenIds[index]),
          owner: account!,
          pool: '' as Address, // This would need to be calculated from token0, token1, and fee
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
  }, [positionData, tokenIds, account])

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
function calculateLiquidityUSD(position: IntegralPosition, pool: IntegralPool): number {
  // Simplified calculation - would need proper math for production
  const tvl = parseFloat(pool.totalValueLockedUSD)
  const totalLiquidity = parseFloat(pool.liquidity)
  const positionLiquidity = parseFloat(position.liquidity)

  if (totalLiquidity === 0) return 0
  return (positionLiquidity / totalLiquidity) * tvl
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
export function useFormattedIntegralPositions(
  pool?: IntegralPool,
  positions?: IntegralPosition[],
): FormattedIntegralPosition[] {
  return useMemo(() => {
    if (!pool || !positions) return []

    return positions.map(position => {
      // Calculate position values
      const liquidityUSD = calculateLiquidityUSD(position, pool)
      const feesUSD = calculateFeesUSD(position, pool)
      const apr = calculatePositionAPR(position, pool)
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
        tickLower: position.tickLower,
        tickUpper: position.tickUpper,
        liquidity: position.liquidity,
      }
    })
  }, [pool, positions])
}
