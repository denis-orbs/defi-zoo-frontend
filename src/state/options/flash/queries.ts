import { readContract } from '@wagmi/core'
import BigNumber from 'bignumber.js'
import { Address, formatUnits, parseUnits } from 'viem'

import { getFlashRedeemerContract } from '@/lib/contracts'
import { wagmiConfig } from '@/lib/wagmi'

import { FlashRedeemerEstimation, FlashRedeemerMetadata } from './types'

export const fetchFlashRedeemerMetadata = async (chainId: number): Promise<FlashRedeemerMetadata | null> => {
  const contract = getFlashRedeemerContract(chainId)
  if (!contract) return null

  const { address, abi } = contract

  const optionToken = (await readContract(wagmiConfig, {
    chainId,
    address,
    abi,
    functionName: 'optionToken',
    args: [],
  })) as Address
  const paymentToken = (await readContract(wagmiConfig, {
    chainId,
    address,
    abi,
    functionName: 'paymentToken',
    args: [],
  })) as Address
  const underlyingToken = (await readContract(wagmiConfig, {
    chainId,
    address,
    abi,
    functionName: 'underlyingToken',
    args: [],
  })) as Address
  const flashPool = (await readContract(wagmiConfig, {
    chainId,
    address,
    abi,
    functionName: 'flashPool',
    args: [],
  })) as Address
  const swapPool = (await readContract(wagmiConfig, {
    chainId,
    address,
    abi,
    functionName: 'swapPool',
    args: [],
  })) as Address

  return {
    optionToken,
    paymentToken,
    underlyingToken,
    flashPool,
    swapPool,
  }
}

/**
 * Fetches flash redeemer estimation for a given option amount.
 * @param paymentTokenDecimals - Defaults to 18. Callers should provide the actual decimals for accurate formatting,
 *                                especially for tokens like USDC (6 decimals)
 */
export const fetchFlashRedeemerEstimation = async (
  chainId: number,
  optionAmount: string,
  optionTokenDecimals: number,
  underlyingTokenDecimals: number,
  paymentTokenDecimals: number = 18,
): Promise<FlashRedeemerEstimation | null> => {
  const contract = getFlashRedeemerContract(chainId)
  if (!contract) return null

  const { address, abi } = contract
  if (!optionAmount || optionAmount === '0') return null

  let parsedAmount: bigint
  try {
    parsedAmount = parseUnits(optionAmount, optionTokenDecimals)
  } catch (error) {
    console.error('Failed to parse option amount for flash estimation:', error)
    return null
  }

  if (parsedAmount <= 0n) return null

  try {
    const estimation = await readContract(wagmiConfig, {
      chainId,
      address,
      abi,
      functionName: 'estimateFlashRedemption',
      args: [parsedAmount],
    })

    if (!estimation) return null

    // The contract returns a struct with named properties
    const result = estimation as {
      optionAmount: bigint
      paymentAmount: bigint
      underlyingReceived: bigint
      flashLoanFee: bigint
    }

    return {
      optionAmount: new BigNumber(formatUnits(result.optionAmount, optionTokenDecimals)),
      optionAmountRaw: new BigNumber(result.optionAmount.toString()),
      paymentAmount: new BigNumber(formatUnits(result.paymentAmount, paymentTokenDecimals)),
      paymentAmountRaw: new BigNumber(result.paymentAmount.toString()),
      underlyingReceived: new BigNumber(formatUnits(result.underlyingReceived, underlyingTokenDecimals)),
      underlyingReceivedRaw: new BigNumber(result.underlyingReceived.toString()),
      flashLoanFee: new BigNumber(formatUnits(result.flashLoanFee, underlyingTokenDecimals)),
      flashLoanFeeRaw: new BigNumber(result.flashLoanFee.toString()),
      optionTokenDecimals,
      paymentTokenDecimals,
      underlyingTokenDecimals,
    }
  } catch (error) {
    console.error('Error calling estimateFlashRedemption:', error)
    return null
  }
}
