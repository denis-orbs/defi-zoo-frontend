import { parseUnits } from 'viem'

import { CONTRACTS } from '@/config'
import { preMiningAbi } from '@/constant/abi'
import { writeAndWatchContract } from '@/state/transactions'

/**
 * Stakes LP tokens into a pre-mining pool
 * @param pid Pool ID in the pre-mining contract
 * @param amount Amount of LP tokens to stake
 * @param chainId Current chain ID
 */
export const stakeInPreMining = async ({
  pid,
  amount,
  chainId,
}: {
  pid: number
  amount: string | number
  chainId: number
}) => {
  const amountWei = parseUnits(amount.toString(), 18).toString()

  const receipt = await writeAndWatchContract({
    address: CONTRACTS.preMining[chainId],
    abi: preMiningAbi,
    functionName: 'deposit',
    args: [pid, amountWei],
    title: 'Stake LP',
    description: 'Staking LP tokens in pre-mining pool',
  })

  return receipt
}

/**
 * Unstakes LP tokens from a pre-mining pool
 * @param pid Pool ID in the pre-mining contract
 * @param amount Amount of LP tokens to unstake
 * @param chainId Current chain ID
 */
export const unstakeFromPreMining = async ({
  pid,
  amount,
  chainId,
}: {
  pid: number
  amount: string | number
  chainId: number
}) => {
  const amountWei = parseUnits(amount.toString(), 18).toString()
  const receipt = await writeAndWatchContract({
    address: CONTRACTS.preMining[chainId],
    abi: preMiningAbi,
    functionName: 'withdraw',
    args: [pid, amountWei],
    title: 'Unstake LP',
    description: 'Unstaking LP tokens from pre-mining pool',
  })

  return receipt
}

/**
 * Harvests rewards from a pre-mining pool
 * @param pid Pool ID in the pre-mining contract
 * @param chainId Current chain ID
 */
export const harvestFromPreMining = async ({ pid, chainId }: { pid: number; chainId: number }) => {
  const amountWei = parseUnits('0', 18).toString()
  const receipt = await writeAndWatchContract({
    address: CONTRACTS.preMining[chainId],
    abi: preMiningAbi,
    functionName: 'withdraw',
    args: [pid, amountWei],
    title: 'Harvest Rewards',
    description: 'Harvesting rewards from pre-mining pool',
  })

  return receipt
}

/**
 * Performs emergency withdrawal from a pre-mining pool
 * This will forfeit any pending rewards
 * @param pid Pool ID in the pre-mining contract
 * @param chainId Current chain ID
 */
export const emergencyWithdrawFromPreMining = async ({ pid, chainId }: { pid: number; chainId: number }) => {
  const receipt = await writeAndWatchContract({
    address: CONTRACTS.preMining[chainId],
    abi: preMiningAbi,
    functionName: 'emergencyWithdraw',
    args: [pid],
    title: 'Emergency Withdraw',
    description: 'Emergency withdrawal from pre-mining pool',
  })

  return receipt
}
