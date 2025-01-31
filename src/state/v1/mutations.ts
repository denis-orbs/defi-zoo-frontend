import BigNumber from 'bignumber.js'
import dayjs from 'dayjs'
import { Address } from 'viem'

import { CONTRACTS, TAX_ASSETS } from '@/config'
import { pairAbi as solidlyPairAbi, routerAbi as solidlyRouterAbi } from '@/constant/abi'
import { NATIVE_WRAPPED } from '@/lib/sdk'
import { toWei } from '@/lib/utils'
import { writeAndWatchContract } from '@/state/transactions'

/**
 * Adds liquidity to a V1 pool
 * Handles native token wrapping and slippage protection
 */
export const addLiquidityToV1Pool = async ({
  firstAsset,
  secondAsset,
  firstAmount,
  secondAmount,
  isStable,
  slippage,
  deadline,
  recipient,
  chainId,
}: {
  firstAsset: any
  secondAsset: any
  firstAmount: string | number
  secondAmount: string | number
  isStable: boolean
  slippage: number
  deadline: number
  recipient: Address
  chainId: number
}) => {
  const sendSlippage = new BigNumber(100).minus(slippage).div(100)
  const sendAmount0 = toWei(firstAmount, firstAsset.decimals).toFixed(0)
  const sendAmount1 = toWei(secondAmount, secondAsset.decimals).toFixed(0)
  const deadlineVal = `${dayjs()
    .add(Number(deadline) * 60, 'second')
    .unix()}`
  const sendAmount0Min = toWei(sendSlippage.times(firstAmount), firstAsset.decimals).toFixed(0)
  const sendAmount1Min = toWei(sendSlippage.times(secondAmount), secondAsset.decimals).toFixed(0)

  let func = 'addLiquidity'
  let params = [
    firstAsset.address,
    secondAsset.address,
    isStable,
    sendAmount0,
    sendAmount1,
    sendAmount0Min,
    sendAmount1Min,
    recipient,
    deadlineVal,
  ]
  let value

  if (firstAsset.address === 'ETH') {
    func = 'addLiquidityETH'
    params = [secondAsset.address, isStable, sendAmount1, sendAmount1Min, sendAmount0Min, recipient, deadlineVal]
    value = BigInt(sendAmount0)
  }
  if (secondAsset.address === 'ETH') {
    func = 'addLiquidityETH'
    params = [firstAsset.address, isStable, sendAmount0, sendAmount0Min, sendAmount1Min, recipient, deadlineVal]
    value = BigInt(sendAmount1)
  }

  return writeAndWatchContract({
    address: CONTRACTS.solidlyRouter[chainId],
    abi: solidlyRouterAbi,
    functionName: func,
    args: params,
    value,
    title: 'Add Liquidity',
    description: 'Adding liquidity to V1 pool',
  })
}

/**
 * Removes liquidity from a V1 pool
 * Handles native token unwrapping and slippage protection
 */
export const removeLiquidityFromV1Pool = async ({
  pair,
  withdrawAmount,
  slippage,
  deadline,
  firstAmount,
  secondAmount,
  recipient,
  chainId,
}: {
  pair: any
  withdrawAmount: string | number
  slippage: number
  deadline: number
  firstAmount: string | number
  secondAmount: string | number
  recipient: Address
  chainId: number
}) => {
  const sendSlippage = new BigNumber(100).minus(slippage).div(100)
  const sendAmount = toWei(withdrawAmount, pair.decimals).toFixed(0)
  const sendAmount0Min = toWei(firstAmount, pair.token0.decimals).times(sendSlippage).toFixed(0)
  const sendAmount1Min = toWei(secondAmount, pair.token1.decimals).times(sendSlippage).toFixed(0)
  const deadlineVal = `${dayjs()
    .add(Number(deadline) * 60, 'second')
    .unix()}`

  let func = 'removeLiquidity'
  let params = [
    pair.token0.address,
    pair.token1.address,
    pair.stable,
    sendAmount,
    sendAmount0Min,
    sendAmount1Min,
    recipient,
    deadlineVal,
  ]

  if (pair.token0.address.toLowerCase() === NATIVE_WRAPPED[chainId].address.toLowerCase()) {
    func = TAX_ASSETS[chainId].includes(pair.token1.address.toLowerCase())
      ? 'removeLiquidityETHSupportingFeeOnTransferTokens'
      : 'removeLiquidityETH'
    params = [pair.token1.address, pair.stable, sendAmount, sendAmount1Min, sendAmount0Min, recipient, deadlineVal]
  }
  if (pair.token1.address.toLowerCase() === NATIVE_WRAPPED[chainId].address.toLowerCase()) {
    func = TAX_ASSETS[chainId].includes(pair.token0.address.toLowerCase())
      ? 'removeLiquidityETHSupportingFeeOnTransferTokens'
      : 'removeLiquidityETH'
    params = [pair.token0.address, pair.stable, sendAmount, sendAmount0Min, sendAmount1Min, recipient, deadlineVal]
  }

  return writeAndWatchContract({
    address: CONTRACTS.solidlyRouter[chainId],
    abi: solidlyRouterAbi,
    functionName: func,
    args: params,
    title: 'Remove Liquidity',
    description: 'Removing liquidity from V1 pool',
  })
}

/**
 * Claims fees from a V1 pool
 */
export const claimV1Fees = async ({ pair }: { pair: any }) =>
  writeAndWatchContract({
    address: pair.address,
    abi: solidlyPairAbi,
    functionName: 'claimFees',
    args: [],
    title: 'Claim Fees',
    description: 'Claiming fees from V1 pool',
  })
