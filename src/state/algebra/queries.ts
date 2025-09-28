import { readContract, readContracts, simulateContract } from '@wagmi/core'
import type { Abi } from 'viem'
import { Address, maxUint128 } from 'viem'

import { CONTRACTS } from '@/config'
import { algebraAbi } from '@/constant/abi/fusion'
import nonfungiblePositionManager from '@/constant/abi/integral/nonfungiblePositionManager'
import { wagmiConfig } from '@/lib/wagmi'
import { Asset } from '@/state/assets/types'

interface ManualPosition {
  tokenId: number
  token0Address: Address
  token1Address: Address
  tickLower: number
  tickUpper: number
  liquidity: bigint
  asset0: Asset
  asset1: Asset
  type: 'Manual'
  symbol: string
  fees: { amount0: bigint; amount1: bigint }
}

export async function fetchUserManualPositions({
  chainId,
  account,
  assets,
}: {
  chainId: number
  account: Address
  assets: Asset[]
}): Promise<ManualPosition[]> {
  // Get user's position balance
  const balance = await readContract(wagmiConfig, {
    address: CONTRACTS.nonfungiblePositionManager[chainId],
    abi: algebraAbi,
    functionName: 'balanceOf',
    args: [account],
  })

  if (!balance) return []

  // Get all token IDs owned by user
  const tokenIdCalls = Array.from({ length: Number(balance) }, (_, i) => ({
    address: CONTRACTS.nonfungiblePositionManager[chainId],
    abi: algebraAbi,
    functionName: 'tokenOfOwnerByIndex',
    args: [account, i],
  }))

  const tokenIds = await readContracts(
    wagmiConfig,
    // @ts-ignore
    {
      contracts: tokenIdCalls,
    },
  )

  // Get position details for each token ID
  const positionCalls = tokenIds.map(({ result: tokenId }) => ({
    address: CONTRACTS.nonfungiblePositionManager[chainId],
    abi: algebraAbi,
    functionName: 'positions',
    args: [tokenId],
  }))

  const positions = await readContracts(
    wagmiConfig,
    // @ts-ignore
    {
      contracts: positionCalls,
    },
  )

  // Get rewards simulation for each position
  const rewards = await Promise.all(
    tokenIds.map(({ result: tokenId }) =>
      simulateContract(wagmiConfig, {
        address: CONTRACTS.nonfungiblePositionManager[chainId],
        abi: algebraAbi,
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

  // Map position data with token information and rewards
  return positions
    .map((position, i) => {
      const positionData = position.result
      const rewardsData = rewards[i].result

      const token0 = assets.find(asset => asset.address.toLowerCase() === (positionData[2] as string).toLowerCase())
      const token1 = assets.find(asset => asset.address.toLowerCase() === (positionData[3] as string).toLowerCase())

      return {
        tokenId: Number(tokenIds[i].result),
        token0Address: positionData[2],
        token1Address: positionData[3],
        tickLower: Number(positionData[4]),
        tickUpper: Number(positionData[5]),
        liquidity: positionData[6],
        asset0: token0,
        asset1: token1,
        type: 'Manual' as const,
        symbol: `${token0?.symbol}/${token1?.symbol}`,
        fees: {
          amount0: BigInt(rewardsData[0] ?? 0),
          amount1: BigInt(rewardsData[1] ?? 0),
        },
      }
    })
    .filter(position => position.asset0 && position.asset1)
}

export async function fetchUserIntegralPositions({
  chainId,
  account,
  assets,
}: {
  chainId: number
  account: Address
  assets: Asset[]
}): Promise<ManualPosition[]> {
  // Get user's position balance from Integral NPM
  const balance = await readContract(wagmiConfig, {
    address: CONTRACTS.algebraIntegralPositionManager[chainId],
    abi: nonfungiblePositionManager,
    functionName: 'balanceOf',
    args: [account],
  })

  if (!balance) return []

  // Get all token IDs owned by user
  const tokenIdCalls = Array.from({ length: Number(balance) }, (_, i) => ({
    address: CONTRACTS.algebraIntegralPositionManager[chainId],
    abi: nonfungiblePositionManager,
    functionName: 'tokenOfOwnerByIndex',
    args: [account, i],
  }))

  const tokenIds = await readContracts(wagmiConfig, {
    contracts: tokenIdCalls as { address: `0x${string}`; abi: Abi; functionName: string; args: any[] }[],
  })

  // Get position details for each token ID
  const positionCalls = tokenIds.map(({ result: tokenId }) => ({
    address: CONTRACTS.algebraIntegralPositionManager[chainId],
    abi: nonfungiblePositionManager,
    functionName: 'positions',
    args: [tokenId],
  }))

  const positions = await readContracts(wagmiConfig, {
    contracts: positionCalls as { address: `0x${string}`; abi: Abi; functionName: string; args: any[] }[],
  })

  // Get rewards simulation for each position
  const rewards = await Promise.all(
    tokenIds.map(({ result: tokenId }) =>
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

  // Map position data with token information and rewards
  return positions
    .map((position, i) => {
      const positionData = position.result
      const rewardsData = rewards[i].result

      const token0 = assets.find(asset => asset.address.toLowerCase() === (positionData[2] as string).toLowerCase())
      const token1 = assets.find(asset => asset.address.toLowerCase() === (positionData[3] as string).toLowerCase())

      return {
        tokenId: Number(tokenIds[i].result),
        token0Address: positionData[2],
        token1Address: positionData[3],
        tickLower: Number(positionData[4]),
        tickUpper: Number(positionData[5]),
        liquidity: positionData[7],
        asset0: token0,
        asset1: token1,
        type: 'Manual' as const,
        symbol: `${token0?.symbol}/${token1?.symbol}`,
        fees: {
          amount0: BigInt(rewardsData[0] ?? 0),
          amount1: BigInt(rewardsData[1] ?? 0),
        },
      }
    })
    .filter(position => position.asset0 && position.asset1 && position.liquidity.gt(0))
}
