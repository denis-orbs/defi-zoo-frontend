import { Address, erc20Abi } from 'viem'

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
