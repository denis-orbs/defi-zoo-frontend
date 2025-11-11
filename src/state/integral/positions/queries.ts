/* eslint-disable import/no-cycle */
import { ApolloQueryResult } from '@apollo/client'
import { CurrencyAmount, Pool, Position, unwrappedToken } from '@cryptoalgebra/custom-pools-sdk'
import { simulateContract } from '@wagmi/core'
import { Abi, Address, formatUnits, maxUint128 } from 'viem'

import { CONTRACTS } from '@/config'
import { ContractName } from '@/config/contracts'
import { integralNonfungiblePositionManagerAbi } from '@/constant/abi'
import nonfungiblePositionManager from '@/constant/abi/integral/nonfungiblePositionManager'
import { infoClient } from '@/graphql/clients'
import { PoolFeeDataFieldsFragment } from '@/graphql/generated/graphql'
import { wagmiConfig } from '@/lib/wagmi'
import { Asset } from '@/state/assets/types'

import { SINGLE_POSITION_QUERY, USER_POSITIONS_QUERY } from '../graphql/queries'
import { brandPosition, IntegralPool, IntegralPosition } from '../types'

/**
 * Fetch user's Integral positions from GraphQL
 */
export async function fetchUserIntegralPositions({
  chainId,
  account,
  assets,
}: {
  chainId: number
  account: Address
  assets: Asset[]
}): Promise<IntegralPosition[]> {
  try {
    const client = infoClient[chainId]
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
    const tokenIds = result.data.positions.map((position: any) => parseInt(position.id, 10))
    const rewards = await Promise.all(
      tokenIds.map(tokenId =>
        simulateContract(wagmiConfig, {
          address: CONTRACTS.algebraIntegralPositionManager[chainId],
          abi: nonfungiblePositionManager as unknown as Abi,
          functionName: 'collect',
          args: [
            {
              tokenId,
              recipient: account,
              amount0Max: maxUint128,
              amount1Max: maxUint128,
            },
          ],
        }),
      ),
    )
    // Brand positions with integral type
    const positions: IntegralPosition[] = result.data.positions.map((position: any, index: number) => {
      const rewardsData = rewards[index].result
      const collectedFeesToken0 = rewardsData[0] || '0'
      const collectedFeesToken1 = rewardsData[1] || '0'
      const amount0Wei = formatUnits(collectedFeesToken0, +position.pool.token0.decimals)
      const amount1Wei = formatUnits(collectedFeesToken1, +position.pool.token1.decimals)
      const feesUSDToken0 =
        Number(amount0Wei) *
          (assets.find(asset => asset.address.toLowerCase() === position.pool.token0.id.toLowerCase())?.price || 0) ||
        '0'
      const feesUSDToken1 =
        Number(amount1Wei) *
          (assets.find(asset => asset.address.toLowerCase() === position.pool.token1.id.toLowerCase())?.price || 0) ||
        '0'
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
        collectedFeesToken0,
        collectedFeesToken1,
        collectedFeesUSDToken0: feesUSDToken0.toString(),
        collectedFeesUSDToken1: feesUSDToken1.toString(),
      })
    })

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
    const client = infoClient[chainId]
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
export function getPositionAPR(
  position: Position,
  pool: IntegralPool | undefined | null,
  poolFeeData: PoolFeeDataFieldsFragment[] | undefined,
  nativePrice: string | undefined,
  liquidity: bigint | number | undefined,
) {
  if (!pool || !poolFeeData || !nativePrice) return

  try {
    const poolDayFees = poolFeeData && Boolean(poolFeeData.length) && Number(poolFeeData[0].feesUSD)
    const yearFee = poolDayFees && poolDayFees * 365
    const liquidityRelation = position && liquidity && Number(position.liquidity.toString()) / Number(liquidity)
    const [amount0, amount1] = position ? [position.amount0.toSignificant(), position.amount1.toSignificant()] : [0, 0]

    const tvl =
      pool &&
      Number(pool.token0.derivedMatic) * Number(nativePrice) * Number(amount0) +
        Number(pool.token1.derivedMatic) * Number(nativePrice) * Number(amount1)
    return liquidityRelation && yearFee && tvl && ((yearFee * liquidityRelation) / tvl) * 100
  } catch {
    return 0
  }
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

export async function getPositionFees(
  pool: IntegralPool,
  uncheckedPosition: Pool,
  owner: Address,
  tokenId: number,
  chainId: number,
  nativePrice: string,
) {
  const { result } = await simulateContract(wagmiConfig, {
    address: CONTRACTS[ContractName.AlgebraIntegralPositionManager][chainId] as Address,
    abi: integralNonfungiblePositionManagerAbi,
    functionName: 'collect',
    args: [
      {
        tokenId: BigInt(tokenId),
        recipient: owner,
        amount0Max: maxUint128,
        amount1Max: maxUint128,
      },
    ],
    chainId,
    account: owner,
  })
  const fees0: bigint = result[0]
  const fees1: bigint = result[1]
  const fees0Raw = CurrencyAmount.fromRawAmount(unwrappedToken(uncheckedPosition.token0), fees0.toString())
  const fees1Raw = CurrencyAmount.fromRawAmount(unwrappedToken(uncheckedPosition.token1), fees1.toString())
  const fees0USD = fees0Raw
    ? Number(fees0Raw.toSignificant()) * (Number(pool.token0.derivedMatic) * Number(nativePrice))
    : 0
  const fees1USD = fees1Raw
    ? Number(fees1Raw.toSignificant()) * (Number(pool.token1.derivedMatic) * Number(nativePrice))
    : 0

  return { tokenId, feesRaw: [fees0Raw, fees1Raw], feesUSD: [fees0USD, fees1USD] }
}
