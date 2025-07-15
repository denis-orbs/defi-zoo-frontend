import { BigNumber } from 'bignumber.js'
import { Address } from 'viem'

import { CONTRACTS } from '@/config'
import { merkleTreeAbi } from '@/constant/abi'
import { toWei } from '@/lib/utils'
import { writeAndWatchContract } from '@/state/transactions'

/**
 * Claims airdrop tokens using merkle proof
 * @param account User's address
 * @param amount Amount to claim (in readable format)
 * @param veShare veShare value (usually 1000 for 100%)
 * @param proof Merkle proof array
 * @param chainId Current chain ID
 */
export const claimAirdrop = async ({
  account,
  amount,
  veShare,
  proof,
  chainId,
}: {
  account: Address
  amount: BigNumber
  veShare: BigNumber
  proof: string[]
  chainId: number
}) => {
  // Convert amount to wei (BigInt), but keep veShare as uint16 number
  const amountWei = BigInt(toWei(amount.toString(), 18).toString())
  const veShareNumber = Math.min(parseInt(veShare.toString(), 10), 65535) // Ensure uint16 range

  const receipt = await writeAndWatchContract({
    address: CONTRACTS.merkleTreeKey[chainId],
    abi: merkleTreeAbi,
    functionName: 'claim',
    args: [account, amountWei, veShareNumber, proof],
    title: 'Claim Airdrop',
    description: `Claiming ${amount.toString()} veCATX tokens`,
  })

  return receipt
}
