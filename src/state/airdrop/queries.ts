import { readContract } from '@wagmi/core'
import { BigNumber } from 'bignumber.js'
import { Address } from 'viem'

import { CONTRACTS, serviceUrls } from '@/config'
import { merkleTreeAbi } from '@/constant/abi'
import { fromWei } from '@/lib/utils'
import { wagmiConfig } from '@/lib/wagmi'

import { AirdropData, AirdropResponse } from './types'

/**
 * Fetch airdrop data for a given address
 * @param chainId - The chain ID
 * @param address - The user's address
 * @returns Promise<AirdropResponse>
 */
export const fetchAirdropData = async ({
  chainId,
  address,
}: {
  chainId: number
  address: Address
}): Promise<AirdropResponse> => {
  const url = `${serviceUrls[chainId].backend}/airdrop/${address}`

  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Failed to fetch airdrop data: ${response.statusText}`)
  }

  const data: AirdropData = await response.json()

  // Convert the data to BigNumber format
  const veShare = new BigNumber(data.veShare || 0)
  const amount = new BigNumber(data.amount || 0)

  // Convert amount from wei to readable format (18 decimals)
  const claimable = fromWei(amount, 18)

  return {
    proof: data.proof || [],
    veShare,
    amount,
    claimable,
  }
}

/**
 * Check if a user has already claimed their airdrop
 * @param chainId - The chain ID
 * @param address - The user's address
 * @returns Promise<boolean>
 */
export const fetchHasClaimed = async ({
  chainId,
  address,
}: {
  chainId: number
  address: Address
}): Promise<boolean> => {
  const merkleTreeAddress = CONTRACTS.merkleTreeKey[chainId]
  if (!merkleTreeAddress) {
    throw new Error(`No merkle tree contract found for chain ${chainId}`)
  }

  const hasClaimed = await readContract(wagmiConfig, {
    address: merkleTreeAddress,
    abi: merkleTreeAbi,
    functionName: 'hasClaimed',
    args: [address],
  })

  return hasClaimed as boolean
}
