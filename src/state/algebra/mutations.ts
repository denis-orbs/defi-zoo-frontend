import { Address, Hex } from 'viem'

import { CONTRACTS } from '@/config'
import nonfungiblePositionManager from '@/constant/abi/integral/nonfungiblePositionManager'
import { NonfungiblePositionManager } from '@/lib/fusion/entities/nonfungiblePositionManager'
import { Position } from '@/lib/fusion-sdk'
import { Currency, JSBI, Percent } from '@/lib/sdk'
import { sendAndWatchTransaction, writeAndWatchContract } from '@/state/transactions'

/**
 * Adds liquidity to an Algebra position
 * Handles slippage tolerance and native token wrapping
 * @param position Position details including token amounts and price range
 * @param slippage Maximum allowed slippage percentage
 * @param recipient Address receiving the LP tokens
 * @param deadline Transaction deadline in minutes
 * @param useNative Whether to use native token (e.g., ETH) instead of wrapped version
 * @param createPool Whether to create a new pool if one doesn't exist
 * @param chainId Current chain ID
 * @returns Transaction receipt
 */
export const addLiquidityToAlgebraPool = async ({
  position,
  slippage,
  recipient,
  deadline,
  useNative,
  createPool,
  chainId,
}: {
  position: Position
  slippage: number
  recipient: Address
  deadline: number
  useNative?: Currency | undefined
  createPool?: boolean
  chainId: number
}) => {
  const timestamp = Math.floor(new Date().getTime() / 1000) + deadline * 60
  const allowedSlippage = new Percent(JSBI.BigInt(slippage * 100), JSBI.BigInt(10000))

  const { calldata, value } = NonfungiblePositionManager.addCallParameters(position, {
    slippageTolerance: allowedSlippage,
    recipient,
    deadline: timestamp.toString(),
    useNative,
    createPool,
  })

  const receipt = await sendAndWatchTransaction({
    account: recipient,
    to: CONTRACTS.nonfungiblePositionManager[chainId],
    data: calldata as Hex,
    value: value ? BigInt(value) : undefined,
    title: 'Add Liquidity',
    description: 'Adding liquidity to Algebra position',
  })

  return receipt
}

/**
 * Claims fees from an Algebra position
 * Collects accumulated fees for both tokens in the position
 * @param tokenId ID of the NFT position
 * @param expectedCurrencyOwed0 Expected amount of token0 fees to collect
 * @param expectedCurrencyOwed1 Expected amount of token1 fees to collect
 * @param recipient Address receiving the collected fees
 * @param chainId Current chain ID
 * @returns Transaction receipt
 */
export const claimAlgebraFees = async ({
  tokenId,
  expectedCurrencyOwed0,
  expectedCurrencyOwed1,
  recipient,
  chainId,
}: {
  tokenId: string
  expectedCurrencyOwed0: any // TODO: Add proper type
  expectedCurrencyOwed1: any // TODO: Add proper type
  recipient: Address
  chainId: number
}) => {
  const { calldata, value } = NonfungiblePositionManager.collectCallParameters({
    tokenId,
    expectedCurrencyOwed0,
    expectedCurrencyOwed1,
    recipient,
  })

  const receipt = await sendAndWatchTransaction({
    account: recipient,
    to: CONTRACTS.nonfungiblePositionManager[chainId],
    data: calldata as Hex,
    value: value ? BigInt(value) : undefined,
    title: 'Claim Fees',
    description: `Claiming fees for Algebra position #${tokenId}`,
  })

  return receipt
}

/**
 * Removes liquidity from an Algebra position
 * Supports partial removal and slippage protection
 * @param tokenId ID of the NFT position
 * @param position Position object representing the current state
 * @param liquidityPercentage Percentage of liquidity to remove (0-1)
 * @param slippage Maximum allowed slippage percentage
 * @param deadline Transaction deadline in minutes
 * @param expectedCurrencyOwed0 Expected amount of token0 fees to collect
 * @param expectedCurrencyOwed1 Expected amount of token1 fees to collect
 * @param recipient Address receiving the removed liquidity and fees
 * @param chainId Current chain ID
 * @returns Transaction receipt
 */
export const removeLiquidityFromAlgebraPool = async ({
  tokenId,
  position,
  liquidityPercentage,
  slippage,
  deadline,
  expectedCurrencyOwed0,
  expectedCurrencyOwed1,
  recipient,
  chainId,
}: {
  tokenId: string
  position: Position
  liquidityPercentage: Percent
  slippage: number
  deadline: number
  expectedCurrencyOwed0: any // TODO: Add proper type
  expectedCurrencyOwed1: any // TODO: Add proper type
  recipient: Address
  chainId: number
}) => {
  const timestamp = Math.floor(new Date().getTime() / 1000) + deadline * 60
  const allowedSlippage = new Percent(JSBI.BigInt(slippage * 100), JSBI.BigInt(10000))

  const { calldata, value } = NonfungiblePositionManager.removeCallParameters(position, {
    tokenId,
    liquidityPercentage,
    slippageTolerance: allowedSlippage,
    deadline: timestamp.toString(),
    collectOptions: {
      expectedCurrencyOwed0,
      expectedCurrencyOwed1,
      recipient,
    },
  })

  const receipt = await sendAndWatchTransaction({
    account: recipient,
    to: CONTRACTS.nonfungiblePositionManager[chainId],
    data: calldata as Hex,
    value: value ? BigInt(value) : undefined,
    title: 'Remove Liquidity',
    description: 'Removing liquidity from Algebra position',
  })

  return receipt
}

/**
 * Burns an Algebra position NFT
 * Can only be called after all liquidity has been removed
 * @param tokenId ID of the NFT position to burn
 * @param recipient Owner of the position
 * @param chainId Current chain ID
 * @returns Transaction receipt
 */
export const burnAlgebraPosition = async ({
  tokenId,
  recipient,
  chainId,
}: {
  tokenId: string
  recipient: Address
  chainId: number
}) => {
  const { calldata, value } = NonfungiblePositionManager.burnCallParameters(tokenId)

  const receipt = await sendAndWatchTransaction({
    account: recipient,
    to: CONTRACTS.nonfungiblePositionManager[chainId],
    data: calldata as Hex,
    value: value ? BigInt(value) : undefined,
    title: 'Burn Position',
    description: `Burning NFT #${tokenId}`,
  })

  return receipt
}

/**
 * Increases liquidity in an existing Algebra position
 * Handles slippage tolerance and native token wrapping
 * @param position Position details including token amounts and price range
 * @param tokenId ID of the NFT position to increase
 * @param slippage Maximum allowed slippage percentage
 * @param deadline Transaction deadline in minutes
 * @param useNative Whether to use native token (e.g., ETH) instead of wrapped version
 * @param recipient Owner of the position
 * @param chainId Current chain ID
 * @returns Transaction receipt
 */
export const increaseLiquidityInAlgebraPool = async ({
  position,
  tokenId,
  slippage,
  deadline,
  useNative,
  recipient,
  chainId,
}: {
  position: Position
  tokenId: string
  slippage: number
  deadline: number
  useNative?: Currency | undefined
  recipient: Address
  chainId: number
}) => {
  const timestamp = Math.floor(new Date().getTime() / 1000) + deadline * 60
  const allowedSlippage = new Percent(JSBI.BigInt(slippage * 100), JSBI.BigInt(10000))

  const { calldata, value } = NonfungiblePositionManager.addCallParameters(position, {
    tokenId,
    slippageTolerance: allowedSlippage,
    deadline: timestamp.toString(),
    useNative,
  })

  const receipt = await sendAndWatchTransaction({
    account: recipient,
    to: CONTRACTS.nonfungiblePositionManager[chainId],
    data: calldata as Hex,
    value: value ? BigInt(value) : undefined,
    title: 'Increase Liquidity',
    description: 'Adding liquidity to existing position',
  })

  return receipt
}

/**
 * Collect fees for Integral position (Integral NPM)
 */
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
    abi: nonfungiblePositionManager,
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
