import { ApolloQueryResult } from '@apollo/client'
import { Address } from 'viem'

import { integralInfoClient } from '../graphql/client'
import { SINGLE_POSITION_QUERY, USER_POSITIONS_QUERY } from '../graphql/queries'
import { brandPosition, IntegralPool, IntegralPosition } from '../types'

/**
 * Fetch user's Integral positions from GraphQL
 */
export async function fetchUserIntegralPositions({
  chainId,
  account,
}: {
  chainId: number
  account: Address
}): Promise<IntegralPosition[]> {
  try {
    const client = integralInfoClient[chainId]
    if (!client) {
      console.warn('No GraphQL client for chain:', chainId)
      return []
    }

    const result: ApolloQueryResult<any> = await client.query({
      query: USER_POSITIONS_QUERY,
      variables: { owner: account.toLowerCase() },
      fetchPolicy: 'network-only',
    })

    if (!result.data?.positions) {
      return []
    }

    // Brand positions with integral type
    const positions: IntegralPosition[] = result.data.positions.map((position: any) =>
      brandPosition({
        tokenId: parseInt(position.id, 10),
        owner: position.owner,
        pool: position.pool.id,
        token0: position.token0.id,
        token1: position.token1.id,
        tickLower: position.tickLower.tickIdx,
        tickUpper: position.tickUpper.tickIdx,
        liquidity: position.liquidity,
        feeGrowthInside0LastX128: position.feeGrowthInside0LastX128 || '0',
        feeGrowthInside1LastX128: position.feeGrowthInside1LastX128 || '0',
        tokensOwed0: position.tokensOwed0 || '0',
        tokensOwed1: position.tokensOwed1 || '0',
        depositedToken0: position.depositedToken0 || '0',
        depositedToken1: position.depositedToken1 || '0',
        withdrawnToken0: position.withdrawnToken0 || '0',
        withdrawnToken1: position.withdrawnToken1 || '0',
        collectedFeesToken0: position.collectedFeesToken0 || '0',
        collectedFeesToken1: position.collectedFeesToken1 || '0',
      }),
    )

    return positions
  } catch (error) {
    console.error('Error fetching user Integral positions:', error)
    return []
  }
}

/**
 * Fetch single Integral position by ID
 */
export async function fetchIntegralPosition({
  chainId,
  tokenId,
}: {
  chainId: number
  tokenId: number
}): Promise<IntegralPosition | null> {
  try {
    const client = integralInfoClient[chainId]
    if (!client) {
      console.warn('No GraphQL client for chain:', chainId)
      return null
    }

    const result: ApolloQueryResult<any> = await client.query({
      query: SINGLE_POSITION_QUERY,
      variables: { positionId: tokenId.toString() },
      fetchPolicy: 'network-only',
    })

    if (!result.data?.position) {
      return null
    }

    const { position } = result.data
    return brandPosition({
      tokenId: parseInt(position.id, 10),
      owner: position.owner,
      pool: position.pool.id,
      token0: position.token0.id,
      token1: position.token1.id,
      tickLower: position.tickLower.tickIdx,
      tickUpper: position.tickUpper.tickIdx,
      liquidity: position.liquidity,
      feeGrowthInside0LastX128: position.feeGrowthInside0LastX128 || '0',
      feeGrowthInside1LastX128: position.feeGrowthInside1LastX128 || '0',
      tokensOwed0: position.tokensOwed0 || '0',
      tokensOwed1: position.tokensOwed1 || '0',
      depositedToken0: position.depositedToken0 || '0',
      depositedToken1: position.depositedToken1 || '0',
      withdrawnToken0: position.withdrawnToken0 || '0',
      withdrawnToken1: position.withdrawnToken1 || '0',
      collectedFeesToken0: position.collectedFeesToken0 || '0',
      collectedFeesToken1: position.collectedFeesToken1 || '0',
    })
  } catch (error) {
    console.error('Error fetching Integral position:', error)
    return null
  }
}

/**
 * Calculate position APR
 */
export function calculatePositionAPR(position: IntegralPosition, pool: IntegralPool): number {
  // Simplified APR calculation
  // In production, this would need proper fee calculation based on position range
  const poolAPR = (parseFloat(pool.feesUSD) / parseFloat(pool.totalValueLockedUSD)) * 365 * 100

  // Adjust APR based on position range
  const currentTick = pool.tick
  const isInRange = currentTick >= position.tickLower && currentTick <= position.tickUpper

  if (!isInRange) return 0

  // Simplified - in reality would need to calculate based on liquidity concentration
  const rangeFactor = Math.min(1, 100 / (position.tickUpper - position.tickLower))

  return poolAPR * rangeFactor
}

/**
 * Calculate position fees earned
 */
export function calculatePositionFees(
  position: IntegralPosition,
  pool: IntegralPool,
): { token0: string; token1: string; totalUSD: number } {
  const token0Fees = position.collectedFeesToken0
  const token1Fees = position.collectedFeesToken1

  // Calculate USD value
  const token0Price = parseFloat(pool.token0Price)
  const token1Price = parseFloat(pool.token1Price)
  const token0USD = parseFloat(token0Fees) * token0Price
  const token1USD = parseFloat(token1Fees) * token1Price

  return {
    token0: token0Fees,
    token1: token1Fees,
    totalUSD: token0USD + token1USD,
  }
}

/**
 * Calculate position value in USD
 */
export function calculatePositionValue(position: IntegralPosition, pool: IntegralPool): number {
  // Get current amounts deposited minus withdrawn
  const token0Amount = parseFloat(position.depositedToken0) - parseFloat(position.withdrawnToken0)
  const token1Amount = parseFloat(position.depositedToken1) - parseFloat(position.withdrawnToken1)

  // Calculate USD values
  const token0Price = parseFloat(pool.token0Price)
  const token1Price = parseFloat(pool.token1Price)

  return token0Amount * token0Price + token1Amount * token1Price
}
