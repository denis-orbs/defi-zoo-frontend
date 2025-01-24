import { readContracts } from '@wagmi/core'
import { Address, formatUnits } from 'viem'

import { CONTRACTS } from '@/config'
import { bribeTokenAbi, optionsAbi, veTHEAbi } from '@/constant/abi'
// import { trackOptions } from '@/utils/analytics'
import { Asset } from '@/state/assets'
import { writeAndWatchContract } from '@/state/transactions/index'
import { wagmiConfig } from '@/wallets/rainbowkit'

const DEFAULT_SLIPPAGE = 2

export const exerciseOption = async ({
  optionAmount,
  principalAmount,
  principalToken,
  account,
  chainId,
}: {
  optionAmount: number
  principalAmount: number
  principalToken: Asset
  account: Address
  chainId: number
}) => {
  // Calculate amount with slippage
  const amountWithSlippage = (principalAmount * (DEFAULT_SLIPPAGE + 100)) / 100

  // Convert amounts to Wei
  const optionAmountWei = BigInt(Math.floor(optionAmount * 10 ** 18))
  const principalAmountWei = BigInt(Math.floor(amountWithSlippage * 10 ** principalToken.decimals))

  const receipt = await writeAndWatchContract({
    address: CONTRACTS.optionsToken[chainId],
    abi: optionsAbi,
    functionName: 'exercise',
    args: [optionAmountWei, principalAmountWei, account],
    title: 'Exercise Option',
    description: `Exercise ${optionAmount} option and ${formatUnits(BigInt(principalAmount), principalToken.decimals)} ${principalToken.symbol}`,
  })

  // Track analytics after successful exercise
  // if (receipt) {
  //   trackOptions({
  //     olynxToLynx: true,
  //     walletAddress: account,
  //     fromAmount: oLynxAmount,
  //     toAmount: principalAmount,
  //     amountUSD: principalAmount * principalToken.price,
  //   })
  // }

  return receipt
}

export const exerciseBribeVoteEscrowToken = async ({
  bribeAmount,
  account,
  chainId,
}: {
  bribeAmount: number
  account: Address
  chainId: number
}) => {
  const bribeAmountWei = BigInt(Math.floor(bribeAmount * 10 ** 18))
  const timestamp = Math.floor(Date.now() / 1000) + 120

  const receipt = await writeAndWatchContract({
    address: CONTRACTS.bribeVoteEscrowToken[chainId],
    abi: bribeTokenAbi,
    functionName: 'exerciseVe',
    args: [bribeAmountWei, BigInt(0), account, BigInt(timestamp)],
    title: 'Exercise BVE Token',
    description: `Exercise ${bribeAmount} BVE Token`,
  })

  return receipt
}

export const exerciseBribeVoteEscrowTokenAndMerge = async ({
  bribeAmount,
  targetId,
  account,
  chainId,
}: {
  bribeAmount: number
  targetId: number
  account: Address
  chainId: number
}) => {
  const bribeAmountWei = BigInt(Math.floor(bribeAmount * 10 ** 18))
  const timestamp = Math.floor(Date.now() / 1000) + 120

  // First transaction: Exercise
  const exerciseReceipt = await writeAndWatchContract({
    address: CONTRACTS.bribeVoteEscrowToken[chainId],
    abi: bribeTokenAbi,
    functionName: 'exerciseVe',
    args: [bribeAmountWei, BigInt(0), account, BigInt(timestamp)],
    title: 'Exercise BVE Token',
    description: `Exercise ${bribeAmount} BVE Token`,
  })

  // Get balance first
  const [balanceOfAccount] = await readContracts(wagmiConfig, {
    // @ts-ignore
    contracts: [
      {
        address: CONTRACTS.veNFT[chainId],
        abi: veTHEAbi,
        functionName: 'balanceOf',
        args: [account],
      },
    ],
    allowFailure: false,
  })

  // Then get the token ID using the balance
  const [currentTokenId] = await readContracts(wagmiConfig, {
    contracts: [
      {
        address: CONTRACTS.veNFT[chainId],
        abi: veTHEAbi,
        functionName: 'tokenOfOwnerByIndex',
        args: [account, balanceOfAccount - BigInt(1)],
      },
    ],
    allowFailure: false,
  })

  // Second transaction: Merge
  const mergeReceipt = await writeAndWatchContract({
    address: CONTRACTS.veNFT[chainId],
    abi: veTHEAbi,
    functionName: 'merge',
    args: [currentTokenId, BigInt(targetId)],
    title: 'Merge veNFT',
    description: `Merge veNFT #${currentTokenId} into #${targetId}`,
  })

  return { exerciseReceipt, mergeReceipt }
}

export const exerciseOptionToVeNFT = async ({
  optionAmount,
  account,
  chainId,
}: {
  optionAmount: number
  account: Address
  chainId: number
}) => {
  const optionAmountWei = BigInt(Math.floor(optionAmount * 10 ** 18))
  const timestamp = Math.floor(Date.now() / 1000) + 120

  const receipt = await writeAndWatchContract({
    address: CONTRACTS.optionsToken[chainId],
    abi: optionsAbi,
    functionName: 'exerciseVe',
    args: [optionAmountWei, BigInt(0), account, BigInt(0), BigInt(timestamp)],
    title: 'Exercise Option to veNFT',
    description: `Exercise ${optionAmount} options into veNFT`,
  })

  return receipt
}

export const exerciseOptionToVeNFTAndMerge = async ({
  optionAmount,
  targetId,
  account,
  chainId,
}: {
  optionAmount: number
  targetId: number
  account: Address
  chainId: number
}) => {
  const optionAmountWei = BigInt(Math.floor(optionAmount * 10 ** 18))
  const timestamp = Math.floor(Date.now() / 1000) + 120

  // First transaction: Exercise
  const exerciseReceipt = await writeAndWatchContract({
    address: CONTRACTS.optionsToken[chainId],
    abi: optionsAbi,
    functionName: 'exerciseVe',
    args: [optionAmountWei, BigInt(0), account, BigInt(0), BigInt(timestamp)],
    title: 'Exercise Option to veNFT',
    description: `Exercise ${optionAmount} options into veNFT`,
  })

  // Get balance first
  const [balanceOfAccount] = await readContracts(wagmiConfig, {
    contracts: [
      {
        address: CONTRACTS.veNFT[chainId],
        abi: veTHEAbi,
        functionName: 'balanceOf',
        args: [account],
      },
    ],
    allowFailure: false,
  })

  // Then get the token ID using the balance
  const [currentTokenId] = await readContracts(wagmiConfig, {
    contracts: [
      // @ts-ignore
      {
        address: CONTRACTS.veNFT[chainId],
        abi: veTHEAbi,
        functionName: 'tokenOfOwnerByIndex',
        args: [account, balanceOfAccount - BigInt(1)],
      },
    ],
    allowFailure: false,
  })

  // Second transaction: Merge
  const mergeReceipt = await writeAndWatchContract({
    address: CONTRACTS.veNFT[chainId],
    abi: veTHEAbi,
    functionName: 'merge',
    args: [currentTokenId, BigInt(targetId)],
    title: 'Merge veNFT',
    description: `Merge veNFT #${currentTokenId} into #${targetId}`,
  })

  return { exerciseReceipt, mergeReceipt }
}
