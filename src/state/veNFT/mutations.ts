import { Address } from 'viem'

import { CONTRACTS } from '@/config'
import { veDistAbi, veNFTAbi, voterAbi } from '@/constant/abi'
import { writeAndWatchContract } from '@/state/transactions'

import { VeNFT } from './types'

/**
 * Merges two veNFTs together
 * Handles pre-merge requirements:
 * - Claims any pending rebases from source veNFT
 * - Resets votes if source veNFT has voted
 * @param fromVeNFT Source veNFT to merge from
 * @param toVeNFT Target veNFT to merge into
 * @param chainId Current chain ID
 */
export const mergeVeNFT = async ({
  fromVeNFT,
  toVeNFT,
  chainId,
}: {
  fromVeNFT: VeNFT
  toVeNFT: VeNFT
  chainId: number
}) => {
  // Handle rebase claims if needed
  if (fromVeNFT.rebase_amount.gt(0)) {
    await writeAndWatchContract({
      address: CONTRACTS.veDistributor[chainId],
      abi: veDistAbi,
      functionName: 'claim',
      args: [BigInt(fromVeNFT.id)],
      title: 'Claim Rebase',
      description: `Claiming rebase for veNFT #${fromVeNFT.id}`,
    })
  }

  // Handle vote reset if needed
  if (fromVeNFT.voted) {
    await writeAndWatchContract({
      address: CONTRACTS.voter[chainId],
      abi: voterAbi,
      functionName: 'reset',
      args: [BigInt(fromVeNFT.id)],
      title: 'Reset Votes',
      description: `Resetting votes for veNFT #${fromVeNFT.id}`,
    })
  }

  // Execute merge
  const receipt = await writeAndWatchContract({
    address: CONTRACTS.veNFT[chainId],
    abi: veNFTAbi,
    functionName: 'merge',
    args: [BigInt(fromVeNFT.id), BigInt(toVeNFT.id)],
    title: 'Merge veNFT',
    description: `Merge veNFT #${fromVeNFT.id} into #${toVeNFT.id}`,
  })

  return receipt
}

/**
 * Increases the locked amount of a veNFT
 * @param tokenId ID of the veNFT to increase
 * @param amount Amount to increase by (in wei)
 * @param chainId Current chain ID
 */
export const increaseVeNFTAmount = async ({
  tokenId,
  amount,
  chainId,
}: {
  tokenId: number
  amount: string
  chainId: number
}) => {
  const receipt = await writeAndWatchContract({
    address: CONTRACTS.veNFT[chainId],
    abi: veNFTAbi,
    functionName: 'increaseAmount',
    args: [BigInt(tokenId), BigInt(amount)],
    title: 'Increase Lock Amount',
    description: `Increasing lock amount for veNFT #${tokenId}`,
  })

  return receipt
}

/**
 * Extends the lock duration of a veNFT
 * @param tokenId ID of the veNFT to extend
 * @param unlockTime New unlock time in seconds from epoch
 * @param isPermanent Whether to make the lock permanent
 * @param chainId Current chain ID
 */
export const extendVeNFTLock = async ({
  tokenId,
  unlockTime,
  isPermanent,
  chainId,
}: {
  tokenId: number
  unlockTime: number
  isPermanent: boolean
  chainId: number
}) => {
  const receipt = await writeAndWatchContract({
    address: CONTRACTS.veNFT[chainId],
    abi: veNFTAbi,
    functionName: 'increaseUnlockTime',
    args: [BigInt(tokenId), BigInt(unlockTime), isPermanent],
    title: 'Extend Lock Duration',
    description: `Extending lock duration for veNFT #${tokenId}`,
  })

  return receipt
}

/**
 * Creates a new veNFT lock
 * @param amount Amount to lock (in wei)
 * @param unlockTime Unlock time in seconds from epoch
 * @param isPermanent Whether to make the lock permanent
 * @param chainId Current chain ID
 */
export const createVeNFTLock = async ({
  amount,
  unlockTime,
  isPermanent,
  chainId,
}: {
  amount: string
  unlockTime: number
  isPermanent: boolean
  chainId: number
}) => {
  const receipt = await writeAndWatchContract({
    address: CONTRACTS.veNFT[chainId],
    abi: veNFTAbi,
    functionName: 'createLock',
    args: [BigInt(amount), BigInt(unlockTime), isPermanent],
    title: 'Lock tokens',
    description: 'Creating new veNFT lock',
  })

  return receipt
}

/**
 * Splits a veNFT into multiple new veNFTs
 * Handles pre-split requirements:
 * - Claims any pending rebases
 * - Resets votes if veNFT has voted
 * @param fromVeNFT veNFT to split
 * @param weights Array of weights for the new veNFTs
 * @param chainId Current chain ID
 */
export const splitVeNFT = async ({
  fromVeNFT,
  weights,
  chainId,
}: {
  fromVeNFT: VeNFT
  weights: number[]
  chainId: number
}) => {
  // Handle rebase claims if needed
  if (fromVeNFT.rebase_amount.gt(0)) {
    await writeAndWatchContract({
      address: CONTRACTS.veDistributor[chainId],
      abi: veDistAbi,
      functionName: 'claim',
      args: [BigInt(fromVeNFT.id)],
      title: 'Claim Rebase',
      description: `Claiming rebase for veNFT #${fromVeNFT.id}`,
    })
  }

  // Handle vote reset if needed
  if (fromVeNFT.voted) {
    await writeAndWatchContract({
      address: CONTRACTS.voter[chainId],
      abi: voterAbi,
      functionName: 'reset',
      args: [BigInt(fromVeNFT.id)],
      title: 'Reset Votes',
      description: `Resetting votes for veNFT #${fromVeNFT.id}`,
    })
  }

  // Execute split
  const receipt = await writeAndWatchContract({
    address: CONTRACTS.veNFT[chainId],
    abi: veNFTAbi,
    functionName: 'split',
    args: [weights, BigInt(fromVeNFT.id)],
    title: 'Split veNFT',
    description: `Splitting veNFT #${fromVeNFT.id}`,
  })

  return receipt
}

/**
 * Transfers a veNFT to another address
 * Handles vote reset if veNFT has voted
 * @param fromVeNFT veNFT to transfer
 * @param from Source address
 * @param to Destination address
 * @param chainId Current chain ID
 */
export const transferVeNFT = async ({
  fromVeNFT,
  from,
  to,
  chainId,
}: {
  fromVeNFT: VeNFT
  from: Address
  to: Address
  chainId: number
}) => {
  // Handle vote reset if needed
  if (fromVeNFT.voted) {
    await writeAndWatchContract({
      address: CONTRACTS.voter[chainId],
      abi: voterAbi,
      functionName: 'reset',
      args: [BigInt(fromVeNFT.id)],
      title: 'Reset Votes',
      description: `Resetting votes for veNFT #${fromVeNFT.id}`,
    })
  }

  // Execute transfer
  const receipt = await writeAndWatchContract({
    address: CONTRACTS.veNFT[chainId],
    abi: veNFTAbi,
    functionName: 'transferFrom',
    args: [from, to, BigInt(fromVeNFT.id)],
    title: 'Transfer veNFT',
    description: `Transfer veNFT #${fromVeNFT.id}`,
  })

  return receipt
}

/**
 * Withdraws locked tokens from a veNFT
 * Handles vote reset if veNFT has voted
 * @param veNFT veNFT to withdraw from
 * @param chainId Current chain ID
 */
export const withdrawVeNFTLock = async ({ veNFT, chainId }: { veNFT: VeNFT; chainId: number }) => {
  // Handle vote reset if needed
  if (veNFT.voted) {
    await writeAndWatchContract({
      address: CONTRACTS.voter[chainId],
      abi: voterAbi,
      functionName: 'reset',
      args: [BigInt(veNFT.id)],
      title: 'Reset Votes',
      description: `Resetting votes for veNFT #${veNFT.id}`,
    })
  }

  // Execute withdraw
  const receipt = await writeAndWatchContract({
    address: CONTRACTS.veNFT[chainId],
    abi: veNFTAbi,
    functionName: 'claim',
    args: [BigInt(veNFT.id)],
    title: 'Withdraw veNFT',
    description: `Withdraw veNFT #${veNFT.id}`,
  })

  return receipt
}

/**
 * Unlocks a permanent veNFT lock
 * Handles vote reset if veNFT has voted
 * @param veNFT veNFT to unlock
 * @param chainId Current chain ID
 */
export const unlockPermanentVeNFT = async ({ veNFT, chainId }: { veNFT: VeNFT; chainId: number }) => {
  // Handle vote reset if needed
  if (veNFT.voted) {
    await writeAndWatchContract({
      address: CONTRACTS.voter[chainId],
      abi: voterAbi,
      functionName: 'reset',
      args: [BigInt(veNFT.id)],
      title: 'Reset Votes',
      description: `Resetting votes for veNFT #${veNFT.id}`,
    })
  }

  // Execute unlock
  const receipt = await writeAndWatchContract({
    address: CONTRACTS.veNFT[chainId],
    abi: veNFTAbi,
    functionName: 'unlockPermanent',
    args: [BigInt(veNFT.id)],
    title: 'Unlock Permanent veNFT',
    description: `Unlocking permanent lock for veNFT #${veNFT.id}`,
  })

  return receipt
}

/**
 * Casts votes for gauges using veNFT voting power
 * @param tokens Array of gauge addresses to vote for
 * @param weights Array of vote weights to assign
 * @param chainId Current chain ID
 */
export const voteForGauges = async ({
  tokens,
  weights,
  chainId,
}: {
  tokens: Address[]
  weights: number[] // weights are already in basis points
  chainId: number
}) => {
  const receipt = await writeAndWatchContract({
    address: CONTRACTS.voter[chainId],
    abi: voterAbi,
    functionName: 'vote',
    args: [tokens, weights],
    title: 'Cast Votes',
    description: 'Casting votes for gauges',
  })

  return receipt
}

/**
 * Resets all votes for the caller's veNFTs
 * @param chainId Current chain ID
 */
export const resetVotes = async ({ chainId }: { chainId: number }) => {
  const receipt = await writeAndWatchContract({
    address: CONTRACTS.voter[chainId],
    abi: voterAbi,
    functionName: 'reset',
    args: [],
    title: 'Reset Votes',
    description: 'Resetting all votes',
  })

  return receipt
}

/**
 * Pokes (re-applies) existing votes to update voting power
 * @param chainId Current chain ID
 */
export const pokeVotes = async ({ chainId }: { chainId: number }) => {
  const receipt = await writeAndWatchContract({
    address: CONTRACTS.voter[chainId],
    abi: voterAbi,
    functionName: 'poke',
    args: [],
    title: 'Revote',
    description: 'Reapplying votes',
  })

  return receipt
}

/**
 * Delegates/Undelegates to a Manager or another wallet
 * @param id veNFT id to delegate
 * @param to address to delegate to
 * @param account Current chain ID
 * @param chainId Current chain ID
 */

export const delegate = async ({ chainId, id, to }: { chainId: number; id: string; to: Address }) => {
  const receipt = await writeAndWatchContract({
    address: CONTRACTS.veNFT[chainId],
    abi: veNFTAbi,
    functionName: 'delegate',
    args: [id, to],
    title: 'Delegate',
    description: `Delegate veNFT #${id}`,
  })

  return receipt
}
