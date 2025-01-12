import { waitForTransactionReceipt, writeContract } from '@wagmi/core'
import { Address, erc20Abi } from 'viem'

import { wagmiConfig } from '@/wallets/rainbowkit'

export async function approveToken({
  tokenAddress,
  spender,
  amount,
}: {
  tokenAddress: Address
  spender: Address
  amount: string
}) {
  // @ts-ignore
  const hash = await writeContract(wagmiConfig, {
    address: tokenAddress,
    abi: erc20Abi,
    functionName: 'approve',
    args: [spender, BigInt(amount)],
  })

  const receipt = await waitForTransactionReceipt(wagmiConfig, { hash })

  return receipt
}
