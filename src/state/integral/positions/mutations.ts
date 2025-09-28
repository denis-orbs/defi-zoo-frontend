import { Address } from 'viem'

import { CONTRACTS } from '@/config'
import integralNonfungiblePositionManagerAbi from '@/constant/abi/integral/nonfungiblePositionManager'
import { getDeadlineTs } from '@/state/integral/utils'
import { writeAndWatchContract } from '@/state/transactions'

export const collectIntegralFees = async ({
  tokenId,
  recipient,
  chainId,
}: {
  tokenId: number
  recipient: Address
  chainId: number
}) => {
  const receipt = await writeAndWatchContract({
    address: CONTRACTS.algebraIntegralPositionManager[chainId] as Address,
    abi: integralNonfungiblePositionManagerAbi,
    functionName: 'collect',
    args: [
      {
        tokenId,
        recipient,
        amount0Max: BigInt('0xffffffffffffffffffffffffffffffff'),
        amount1Max: BigInt('0xffffffffffffffffffffffffffffffff'),
      },
    ],
    title: 'Collect Fees',
    description: `Collect fees for position #${tokenId}`,
  })
  return receipt
}

export const removeLiquidityIntegral = async ({
  tokenId,
  liquidity,
  amount0Min,
  amount1Min,
  deadline,
  chainId,
  recipient,
}: {
  tokenId: number
  liquidity: string
  amount0Min: string
  amount1Min: string
  deadline: number
  chainId: number
  recipient: Address
}) => {
  const decreaseResult = await writeAndWatchContract({
    address: CONTRACTS.algebraIntegralPositionManager[chainId] as Address,
    abi: integralNonfungiblePositionManagerAbi,
    functionName: 'decreaseLiquidity',
    args: [
      {
        tokenId,
        liquidity,
        amount0Min,
        amount1Min,
        deadline: getDeadlineTs(deadline),
      },
    ],
    title: 'Remove Liquidity',
    description: `Remove liquidity for position #${tokenId}`,
  })

  const collectResult = await collectIntegralFees({
    tokenId,
    recipient,
    chainId,
  })

  return { decreaseResult, collectResult }
}

export const increaseLiquidityIntegral = async ({
  tokenId,
  amount0Desired,
  amount1Desired,
  amount0Min,
  amount1Min,
  deadline,
  chainId,
}: {
  tokenId: number
  amount0Desired: string
  amount1Desired: string
  amount0Min: string
  amount1Min: string
  deadline: number
  chainId: number
}) =>
  await writeAndWatchContract({
    address: CONTRACTS.algebraIntegralPositionManager[chainId] as Address,
    abi: integralNonfungiblePositionManagerAbi,
    functionName: 'increaseLiquidity',
    args: [
      {
        tokenId,
        amount0Desired,
        amount1Desired,
        amount0Min,
        amount1Min,
        deadline: getDeadlineTs(deadline),
      },
    ],
    title: 'Increase Liquidity',
    description: `Increasing liquidity for position #${tokenId}`,
  })
