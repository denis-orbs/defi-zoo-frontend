import { defiedgeStrategyAbi } from '@/constant/abi/fusion'
import { Pool } from '@/state/pools/types'
import { writeAndWatchContract } from '@/state/transactions'

/**
 * Adds liquidity to a DefiedgeStrategy pool
 * @param pool DefiedgeStrategy pool details
 * @param amount0Wei First token amount in wei
 * @param amount1Wei Second token amount in wei
 * @param account User's address
 */
export const addLiquidityToDefiedgePool = async ({
  pool,
  amount0Wei,
  amount1Wei,
}: {
  pool: Pool
  amount0Wei: bigint
  amount1Wei: bigint
}) => {
  // Execute deposit
  const receipt = await writeAndWatchContract({
    address: pool.address,
    abi: defiedgeStrategyAbi,
    functionName: 'mint',
    args: [amount0Wei, amount1Wei, 0n, 0n, 0n],
    title: 'Add Liquidity',
    description: `Adding liquidity to ${pool.symbol}`,
  })

  return receipt
}

/**
 * Removes liquidity from a DefiedgeStrategy pool
 * @param pool DefiedgeStrategy pool details
 * @param amountWei LP token amount to burn in wei
 * @param account User's address
 */
export const removeLiquidityFromDefiedgePool = async ({ pool, amountWei }: { pool: Pool; amountWei: bigint }) => {
  const receipt = await writeAndWatchContract({
    address: pool.address,
    abi: defiedgeStrategyAbi,
    functionName: 'burn',
    args: [amountWei, 0n, 0n],
    title: 'Remove Liquidity',
    description: `Removing ${pool.symbol} liquidity`,
  })

  return receipt
}
