import BigNumber from 'bignumber.js'
import dayjs from 'dayjs'
import { Address, parseUnits } from 'viem'

import { CONTRACTS, TAX_ASSETS } from '@/config'
import { pairAbi as solidlyPairAbi, routerAbi as solidlyRouterAbi } from '@/constant/abi'
import { NATIVE_WRAPPED } from '@/lib/sdk'
import { Pair } from '@/state/pairs'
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
  const sendAmount0 = parseUnits(firstAmount.toString(), firstAsset.decimals)
  const sendAmount1 = parseUnits(secondAmount.toString(), secondAsset.decimals)
  const sendAmount0Min = parseUnits(new BigNumber(firstAmount).times(sendSlippage).toString(), firstAsset.decimals)
  const sendAmount1Min = parseUnits(new BigNumber(secondAmount).times(sendSlippage).toString(), secondAsset.decimals)
  const deadlineVal = `${dayjs()
    .add(Number(deadline) * 60, 'second')
    .unix()}`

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
    value = sendAmount0
  }
  if (secondAsset.address === 'ETH') {
    func = 'addLiquidityETH'
    params = [firstAsset.address, isStable, sendAmount0, sendAmount0Min, sendAmount1Min, recipient, deadlineVal]
    value = sendAmount1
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
  pair: Pair
  withdrawAmount: string | number
  slippage: number
  deadline: number
  firstAmount: string | number
  secondAmount: string | number
  recipient: Address
  chainId: number
}) => {
  const isStable = pair?.type?.toLocaleLowerCase() === 'stable'

  const sendSlippage = new BigNumber(100).minus(slippage).div(100)
  const sendAmount = parseUnits(withdrawAmount.toString(), 18)
  const sendAmount0Min = parseUnits(new BigNumber(firstAmount).times(sendSlippage).toString(), pair.token0.decimals)
  const sendAmount1Min = parseUnits(new BigNumber(secondAmount).times(sendSlippage).toString(), pair.token1.decimals)

  const deadlineVal = `${dayjs()
    .add(Number(deadline) * 60, 'second')
    .unix()}`

  let func = 'removeLiquidity'
  let params = [
    pair.token0.address,
    pair.token1.address,
    isStable,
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
    params = [pair.token1.address, isStable, sendAmount, sendAmount1Min, sendAmount0Min, recipient, deadlineVal]
  }
  if (pair.token1.address.toLowerCase() === NATIVE_WRAPPED[chainId].address.toLowerCase()) {
    func = TAX_ASSETS[chainId].includes(pair.token0.address.toLowerCase())
      ? 'removeLiquidityETHSupportingFeeOnTransferTokens'
      : 'removeLiquidityETH'
    params = [pair.token0.address, isStable, sendAmount, sendAmount0Min, sendAmount1Min, recipient, deadlineVal]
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
