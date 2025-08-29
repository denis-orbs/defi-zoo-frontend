import { Position, toHex } from '@cryptoalgebra/custom-pools-sdk'
import { Address } from 'viem'

import { CONTRACTS } from '@/config'
import integralNonfungiblePositionManagerAbi from '@/constant/abi/integral/nonfungiblePositionManager'
import { JSBI, Percent } from '@/lib/sdk'
import { getDeadlineTs } from '@/state/integral/utils'
import { writeAndWatchContract } from '@/state/transactions'

export const mintPositionAlgebraIntegral = async ({
  position,
  slippage,
  recipient,
  deadline,
  chainId,
  deployer,
}: {
  position: Position
  slippage: number
  recipient: Address
  deadline: number
  chainId: number
  deployer: Address
}) => {
  const allowedSlippage = new Percent(JSBI.BigInt(slippage * 100), JSBI.BigInt(10000))
  const minimumAmounts = position.mintAmountsWithSlippage(allowedSlippage)
  const amount0Min = toHex(minimumAmounts.amount0)
  const amount1Min = toHex(minimumAmounts.amount1)
  return await writeAndWatchContract({
    address: CONTRACTS.algebraIntegralPositionManager[chainId] as Address,
    abi: integralNonfungiblePositionManagerAbi,
    functionName: 'mint',
    args: [
      {
        token0: position.pool.token0.address,
        token1: position.pool.token1.address,
        deployer,
        tickLower: position.tickLower,
        tickUpper: position.tickUpper,
        amount0Desired: toHex(position.mintAmounts.amount0),
        amount1Desired: toHex(position.mintAmounts.amount1),
        amount0Min,
        amount1Min,
        recipient,
        deadline: getDeadlineTs(deadline),
      },
    ],
    title: 'Mint Position Algebra Integral',
    description: `Minting position Algebra Integral for ${position.pool.token0.symbol}/${position.pool.token1.symbol}`,
  })
}
