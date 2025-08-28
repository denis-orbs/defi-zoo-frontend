import { Address } from 'viem'

import { CONTRACTS } from '@/config'
import integralNonfungiblePositionManagerAbi from '@/constant/abi/integral/nonfungiblePositionManager'
import { writeAndWatchContract } from '@/state/transactions'

export const collectIntegralFees = async ({
  tokenId,
  recipient,
  chainId,
}: {
  tokenId: number
  recipient: Address
  chainId: number
}) =>
  writeAndWatchContract({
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

export const removeLiquidityIntegral = async ({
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
}) =>
  writeAndWatchContract({
    address: CONTRACTS.algebraIntegralPositionManager[chainId] as Address,
    abi: integralNonfungiblePositionManagerAbi,
    functionName: 'decreaseLiquidity',
    args: [
      {
        tokenId,
        liquidity,
        amount0Min,
        amount1Min,
        deadline: Date.now() + deadline,
      },
    ],
    title: 'Remove Liquidity',
    description: `Remove liquidity for position #${tokenId}`,
  })
