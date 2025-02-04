import { Address } from 'viem'

import { getSteerManager, getSteerPeriphery } from '@/lib/contracts'
import { writeAndWatchContract } from '@/state/transactions'

export async function addLiquidityToSteerPool({
  pool,
  amount0Wei,
  amount1Wei,
  account,
}: {
  pool: any
  amount0Wei: string
  amount1Wei: string
  account: Address
}) {
  const steerPeripheryContract = getSteerPeriphery()

  const amount0WeiStr = amount0Wei.toString()
  const amount1WeiStr = amount1Wei.toString()

  const amount0Min = (BigInt(amount0WeiStr) * 99n) / 100n
  const amount1Min = (BigInt(amount1WeiStr) * 99n) / 100n

  return writeAndWatchContract({
    address: steerPeripheryContract.address,
    abi: steerPeripheryContract.abi,
    functionName: 'deposit',
    args: [pool.address, amount0WeiStr, amount1WeiStr, amount0Min.toString(), amount1Min.toString(), account],
    title: 'Add Liquidity',
    description: `Adding liquidity to ${pool.symbol}`,
  })
}

export async function removeLiquidityFromSteerPool({
  pool,
  amountWei,
  account,
}: {
  pool: any
  amountWei: string
  account: Address
}) {
  const steerManagerContract = getSteerManager(pool.address)
  return writeAndWatchContract({
    address: steerManagerContract.address,
    abi: steerManagerContract.abi,
    functionName: 'withdraw',
    args: [amountWei, 0, 0, account],
    title: 'Remove Liquidity',
    description: `Removing ${pool.symbol} liquidity`,
  })
}
