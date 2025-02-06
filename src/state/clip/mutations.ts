import { Address } from 'viem'

import { clipHypervisorAbi } from '@/constant/abi/fusion'
import { Pool } from '@/state/pools/types'
import { writeAndWatchContract } from '@/state/transactions'

/**
 * Adds liquidity to a Clip pool
 * @param pool Clip pool details
 * @param amount0Wei First token amount in wei
 * @param amount1Wei Second token amount in wei
 * @param account User's address
 */
export const addLiquidityToClipPool = async ({
  pool,
  amount0Wei,
  amount1Wei,
  account,
}: {
  pool: Pool
  amount0Wei: bigint
  amount1Wei: bigint
  account: Address
}) => {
  const receipt = await writeAndWatchContract({
    address: pool.address,
    abi: clipHypervisorAbi,
    functionName: 'depositPair',
    args: [amount0Wei, amount1Wei, account],
    title: 'Add Liquidity',
    description: `Adding liquidity to ${pool.symbol}`,
  })

  return receipt
}

/**
 * Removes liquidity from a Clip pool
 * @param pool Clip pool details
 * @param amountWei LP token amount to burn in wei
 * @param account User's address
 */
export const removeLiquidityFromClipPool = async ({
  pool,
  amountWei,
  account,
}: {
  pool: Pool
  amountWei: bigint
  account: Address
}) => {
  const receipt = await writeAndWatchContract({
    address: pool.address,
    abi: clipHypervisorAbi,
    functionName: 'withdrawPair',
    args: [amountWei, account, 0n, 0n], // minAmount0Out and minAmount1Out set to 0 as per original code
    title: 'Remove Liquidity',
    description: `Removing ${pool.symbol} liquidity`,
  })

  return receipt
}
