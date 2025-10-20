import { Address, erc20Abi, maxUint256 } from 'viem'

import { CONTRACTS } from '@/config'
import { NATIVE_CURRENCY } from '@/config/tokens'
import { writeAndWatchContract } from '@/state/transactions'
// import store from '@/stateV1'

export async function approveToken({
  tokenAddress,
  spender,
  amount,
  symbol,
  // TODO: Pull from state.settings.infiniteApprovals
  useInfiniteApproval = true, // Default to true to preserve existing behavior
  addBuffer = true, // Add 5% buffer when using exact amounts (default true for backward compatibility)
}: {
  tokenAddress: Address
  spender: Address
  amount: string
  symbol: string
  useInfiniteApproval?: boolean
  addBuffer?: boolean
}) {
  // TODO: Fix issue later
  // const state = store.getState()
  // const { infiniteApprovals } = state.settings
  const infiniteApprovals = useInfiniteApproval
  let approvalAmount: bigint
  if (infiniteApprovals) {
    approvalAmount = maxUint256
  } else {
    // Amount is expected to be in wei already
    const baseAmount = BigInt(amount)
    if (addBuffer) {
      const bufferedAmount = (baseAmount * 105n) / 100n
      approvalAmount = bufferedAmount > maxUint256 ? baseAmount : bufferedAmount
    } else {
      approvalAmount = baseAmount
    }
  }

  // @ts-ignore
  const receipt = await writeAndWatchContract({
    address: tokenAddress,
    abi: erc20Abi,
    functionName: 'approve',
    args: [spender, approvalAmount],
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
