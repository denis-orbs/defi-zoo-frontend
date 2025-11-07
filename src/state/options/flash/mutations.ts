import { Address, parseUnits } from 'viem'

import CONTRACTS, { ContractName } from '@/config/contracts'
import { getFlashRedeemerContract } from '@/lib/contracts'
import { writeAndWatchContract } from '@/state/transactions'

interface FlashRedeemArgs {
  account: Address
  chainId: number
  optionAmount: string
  optionTokenDecimals: number
  minUnderlyingOut: string
  underlyingTokenDecimals: number
}

export const flashRedeem = async ({
  account: _account,
  chainId,
  optionAmount,
  optionTokenDecimals,
  minUnderlyingOut,
  underlyingTokenDecimals,
}: FlashRedeemArgs) => {
  const contract = getFlashRedeemerContract()
  if (!contract) {
    throw new Error('Flash redeemer contract is not configured for the current chain')
  }

  const optionAmountWei = parseUnits(optionAmount, optionTokenDecimals)

  let minUnderlyingWei = 0n
  if (minUnderlyingOut) {
    if (underlyingTokenDecimals === undefined) {
      throw new Error('underlyingTokenDecimals must be provided when minUnderlyingOut is specified')
    }
    minUnderlyingWei = parseUnits(minUnderlyingOut, underlyingTokenDecimals)
  }

  return writeAndWatchContract({
    address: CONTRACTS[ContractName.OTokenFlashRedeemer][chainId],
    abi: contract.abi,
    functionName: 'flashRedeem',
    args: [optionAmountWei, minUnderlyingWei],
    title: 'Flash Redeem Options',
    description: `Flash redeem ${Number(optionAmount).toFixed(2)} options`,
  })
}
