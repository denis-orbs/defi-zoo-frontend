import { Address, erc20Abi } from 'viem'

import { CONTRACTS } from '@/config'
import { NATIVE_CURRENCY } from '@/config/tokens'
import { writeAndWatchContract } from '@/state/transactions'

export async function approveToken({
  tokenAddress,
  spender,
  amount,
  symbol,
}: {
  tokenAddress: Address
  spender: Address
  amount: string
  symbol: string
}) {
  // @ts-ignore
  const receipt = await writeAndWatchContract({
    address: tokenAddress,
    abi: erc20Abi,
    functionName: 'approve',
    args: [spender, BigInt(amount)],
    title: 'Approve Token',
    description: `Approve ${symbol}`,
  })

  return receipt
}

/**
 * Wraps native token
 */
export const wrapNativeToken = async ({ amountWei, chainId }: { amountWei: bigint; chainId: number }) =>
  await writeAndWatchContract({
    address: CONTRACTS.wrappedNative[chainId],
    abi: [
      {
        constant: false,
        inputs: [],
        name: 'deposit',
        outputs: [],
        payable: true,
        stateMutability: 'payable',
        type: 'function',
      },
    ],
    functionName: 'deposit',
    args: [],
    value: amountWei,
    title: 'Wrap Native Token',
    description: `Wrapping ${NATIVE_CURRENCY[chainId].symbol}`,
  } as any)

/**
 * Unwraps wrapped native token
 */
export const unwrapNativeToken = async ({ amountWei, chainId }: { amountWei: bigint; chainId: number }) =>
  await writeAndWatchContract({
    address: CONTRACTS.wrappedNative[chainId],
    abi: [
      {
        constant: false,
        inputs: [{ name: 'wad', type: 'uint256' }],
        name: 'withdraw',
        outputs: [],
        payable: false,
        stateMutability: 'nonpayable',
        type: 'function',
      },
    ],
    functionName: 'withdraw',
    args: [amountWei],
    title: 'Unwrap Native Token',
    description: `Unwrapping ${NATIVE_CURRENCY[chainId].symbol}`,
  } as any)
