import { Address } from 'viem'

import { CONTRACTS } from '@/config'
import { gaugeAbi, voterAbi } from '@/constant/abi'
import { writeAndWatchContract } from '@/state/transactions'

/**
 * Claims rewards from a single gauge
 * @param gaugeAddress Address of the gauge to claim from
 */
export const claimGaugeRewards = async ({
  gaugeAddress,
  chainId,
  account,
  tokens,
}: {
  gaugeAddress: Address
  chainId: number
  account: Address
  tokens?: Address[]
}) => {
  const receipt = await writeAndWatchContract({
    address: gaugeAddress,
    abi: gaugeAbi,
    functionName: 'getReward',
    args: [account, tokens ? [CONTRACTS.optionsToken[chainId], ...tokens] : [CONTRACTS.optionsToken[chainId]]],
    description: 'Claiming gauge rewards',
  })

  return receipt
}

/**
 * Claims rewards from multiple gauges in a single transaction
 * @param gaugeAddresses Array of gauge addresses to claim from
 * @param tokensByGauge Record mapping gauge addresses to their extra reward tokens
 * @param chainId Current chain ID
 */
export const claimAllGaugeRewards = async ({
  gaugeAddresses,
  tokensByGauge,
  chainId,
}: {
  gaugeAddresses: Address[]
  tokensByGauge: Record<Address, Address[]>
  chainId: number
}) => {
  // Transform tokensByGauge to 2D array format expected by claimRewardTokens
  const tokensArray = gaugeAddresses.map(gaugeAddress => {
    const tokens = tokensByGauge[gaugeAddress] || []
    return [CONTRACTS.optionsToken[chainId], ...tokens]
  })

  const receipt = await writeAndWatchContract({
    address: CONTRACTS.voter[chainId],
    abi: voterAbi,
    functionName: 'claimRewardTokens',
    args: [gaugeAddresses, tokensArray],
    title: 'Claim All Rewards',
    description: `Claiming rewards from ${gaugeAddresses.length} gauges`,
  })

  return receipt
}

/**
 * Stakes LP tokens into a gauge
 * @param gaugeAddress Address of the gauge to stake in
 * @param amount Amount of LP tokens to stake
 */
export const stakeInGauge = async ({
  gaugeAddress,
  amountWei,
}: {
  gaugeAddress: Address
  amountWei: string | number
}) => {
  const receipt = await writeAndWatchContract({
    address: gaugeAddress,
    abi: gaugeAbi,
    functionName: 'deposit',
    args: [amountWei],
    title: 'Stake LP',
    description: 'Staking LP tokens in gauge',
  })

  return receipt
}

/**
 * Unstakes LP tokens from a gauge
 * @param gaugeAddress Address of the gauge to unstake from
 * @param amount Amount of LP tokens to unstake
 * @param shouldHarvest Whether to also harvest rewards
 */
export const unstakeFromGauge = async ({
  gaugeAddress,
  amount,
  shouldHarvest,
}: {
  gaugeAddress: Address
  amount: number
  shouldHarvest: boolean
}) => {
  // If shouldHarvest is true, use withdrawAllAndHarvest
  if (shouldHarvest) {
    const receipt = await writeAndWatchContract({
      address: gaugeAddress,
      abi: gaugeAbi,
      functionName: 'withdrawAllAndHarvest',
      args: [],
      title: 'Unstake and Harvest',
      description: 'Unstaking LP tokens and claiming rewards',
    })
    return receipt
  }

  // Otherwise just withdraw the specified amount
  const amountWei = BigInt(Math.floor(amount * 1e18))
  const receipt = await writeAndWatchContract({
    address: gaugeAddress,
    abi: gaugeAbi,
    functionName: 'withdraw',
    args: [amountWei],
    title: 'Unstake LP',
    description: 'Unstaking LP tokens from gauge',
  })

  return receipt
}
