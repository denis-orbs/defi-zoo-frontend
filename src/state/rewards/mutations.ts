import { getChainId } from '@wagmi/core'
import { Address } from 'viem'

import { CONTRACTS } from '@/config'
import { bribeAbi, merklDistributorAbi, veDistAbi, voterAbi } from '@/constant/abi'
import { wagmiConfig } from '@/lib/wagmi'
import { writeAndWatchContract } from '@/state/transactions/index'
import { VeNFT } from '@/state/veNFT'

import { PoolWithRewards } from './types'

export const claimBribeRewards = async ({
  pool,
  veNft,
  bribeTokens,
}: {
  pool: PoolWithRewards
  veNft: VeNFT
  bribeTokens: Address[]
}) => {
  if (bribeTokens.length === 0) return

  // @ts-ignore - Ignore type checking for the contract calls
  const receipt = await writeAndWatchContract({
    address: pool.gauge.bribe,
    abi: bribeAbi,
    functionName: 'getReward',
    args: [BigInt(veNft.id), bribeTokens],
    title: 'Claim Bribes',
    description: `Claiming bribes for veNFT #${veNft.id}`,
  })

  return receipt
}

export const claimFeeRewards = async ({
  pool,
  veNft,
  feeTokens,
}: {
  pool: PoolWithRewards
  veNft: VeNFT
  feeTokens: Address[]
}) => {
  if (feeTokens.length === 0) return

  const receipt = await writeAndWatchContract({
    address: pool.gauge.fee,
    abi: bribeAbi,
    functionName: 'getReward',
    args: [BigInt(veNft.id), feeTokens],
    title: 'Claim Fees',
    description: `Claiming fees for veNFT #${veNft.id}`,
  })

  return receipt
}

// TODO: Make chunks
export const claimAllBribeRewards = async ({ pools, veNft }: { pools: PoolWithRewards[]; veNft: VeNFT }) => {
  const bribeRewards = pools.filter(pool => pool.isBribeExist)
  if (bribeRewards.length === 0) return
  const bribeAddresses = bribeRewards.map(pool => pool.gauge.bribe)
  const bribeTokens = bribeRewards.map(pool => pool.rewards.map(reward => reward.address))
  const chainId = getChainId(wagmiConfig)

  // @ts-ignore - Ignore type checking for the contract calls
  const receipt = await writeAndWatchContract({
    address: CONTRACTS.voter[chainId],
    abi: voterAbi,
    functionName: 'claimBribes',
    args: [bribeAddresses, bribeTokens, BigInt(veNft.id)],
    title: 'Claim Bribes',
    description: `Claiming bribes for veNFT #${veNft.id}`,
  })
  return receipt
}

export const claimAllFeeRewards = async ({ pools, veNft }: { pools: PoolWithRewards[]; veNft: VeNFT }) => {
  const feeRewards = pools.filter(pool => pool.isFeeExist)
  if (feeRewards.length === 0) return
  const chainId = getChainId(wagmiConfig)
  const feeAddresses = feeRewards.map(pool => pool.gauge.fee)
  const feeTokens = feeRewards.map(pool => pool.rewards.map(reward => reward.address))

  // @ts-ignore - Ignore type checking for the contract calls
  const receipt = await writeAndWatchContract({
    address: CONTRACTS.voter[chainId],
    abi: voterAbi,
    functionName: 'claimFees',
    args: [feeAddresses, feeTokens, BigInt(veNft.id)],
    title: 'Claim Fees',
    description: `Claiming fees for veNFT #${veNft.id}`,
  })
  return receipt
}

export const claimRebase = async ({ veNft }: { veNft: VeNFT }) => {
  const chainId = getChainId(wagmiConfig)

  // @ts-ignore - Ignore type checking for the contract calls
  const receipt = await writeAndWatchContract({
    address: CONTRACTS.veDistributor[chainId],
    abi: veDistAbi,
    functionName: 'claim',
    args: [BigInt(veNft.id)],
    title: 'Claim Rebase',
    description: `Claiming rebases for veNFT #${veNft.id}`,
  })

  return receipt
}

export const claimRewardMerkl = async (
  address: Address[],
  tokens: Address[],
  amounts: bigint[],
  proofs: string[][],
) => {
  const chainId = getChainId(wagmiConfig)
  const receipt = await writeAndWatchContract({
    address: CONTRACTS.merklDistributor[chainId],
    abi: merklDistributorAbi,
    functionName: 'claim',
    args: [address, tokens, amounts, proofs],
    title: 'Claim Reward Merkl',
    description: 'Claiming reward Merkl',
  })
  return receipt
}
