import { Address, parseUnits } from 'viem'

import { steerManagerAbi } from '@/constant/abi/fusion'
import { getSteerPeriphery } from '@/lib/contracts'
import { writeAndWatchContract } from '@/state/transactions'

export async function addLiquidityToSteerPool({
  pool,
  amount0Wei,
  amount1Wei,
  account,
}: {
  pool: any
  amount0Wei: bigint
  amount1Wei: bigint
  account: Address
}) {
  const steerPeripheryContract = getSteerPeriphery()

  const amount0Min = (amount0Wei * 99n) / 100n
  const amount1Min = (amount1Wei * 99n) / 100n

  return writeAndWatchContract({
    address: steerPeripheryContract.address,
    abi: steerPeripheryContract.abi,
    functionName: 'deposit',
    args: [pool.address, amount0Wei, amount1Wei, amount0Min.toString(), amount1Min.toString(), account],
    title: 'Add Liquidity',
    description: `Adding liquidity to ${pool.symbol}`,
  })
}

export async function removeLiquidityFromSteerPool({
  pool,
  amount,
  account,
}: {
  pool: any
  amount: string
  account: Address
}) {
  const amountWei = parseUnits(amount, 18)
  // Use withdraw with min amounts set to 0 like in V1
  return writeAndWatchContract({
    address: pool.address,
    abi: steerManagerAbi,
    functionName: 'withdraw',
    args: [amountWei.toString(), '0', '0', account],
    title: 'Remove Liquidity',
    description: `Removing ${pool.symbol} liquidity`,
  })
}
