import { getBalance, GetBalanceReturnType, readContract, readContracts } from '@wagmi/core'
import BigNumber from 'bignumber.js'
import { Address, erc20Abi, formatUnits } from 'viem'

import { serviceUrls } from '@/config'
import { NATIVE_CURRENCY } from '@/config/tokens'
import { wagmiConfig } from '@/wallets/rainbowkit'

import { Asset } from './types'

export async function fetchAssets({ chainId }: { chainId: number }): Promise<Asset[]> {
  const response = await fetch(`${serviceUrls[chainId].backend}/tracking/assets`)
  if (!response.ok) {
    throw new Error('Failed to fetch assets, Network response was not ok')
  }
  return response.json()
}

export async function fetchUserNativeBalance({
  chainId,
  account,
}: {
  chainId: number
  account?: Address
}): Promise<Asset> {
  const response = await getBalance(wagmiConfig, {
    address: account,
  })
  const nativeBalance = response?.value.toString()
  return { balance: nativeBalance, ...NATIVE_CURRENCY[chainId] }
}

export async function fetchUserBalances({ account }: { account?: Address }): Promise<GetBalanceReturnType> {
  const response = await getBalance(wagmiConfig, {
    address: account,
  })
  return response
}

export async function fetchUserAssets({ assets, account }: { assets: Asset[]; account?: Address }): Promise<Asset[]> {
  const calls = assets.map(asset => ({
    address: asset.address,
    abi: erc20Abi,
    functionName: 'balanceOf',
    args: [account],
  }))
  // TODO: When switching type to strict we can get rid of the excessively deep type instantiation error
  // @ts-ignore - Ignore type checking for the contract calls
  const response = await readContracts(wagmiConfig, { contracts: calls })
  const results = response.map((result, index) => ({
    ...assets[index],
    balance: new BigNumber(result.result.toString()),
    formattedBalance: result.result?.toString()
      ? formatUnits(BigInt(result.result.toString()), assets[index].decimals)
      : undefined,
  }))
  return results
}

export const checkTokenAllowance = async ({
  tokenAddress,
  owner,
  spender,
  amount,
}: {
  tokenAddress: Address
  owner: Address
  spender: Address
  amount: string
}): Promise<boolean> => {
  try {
    const allowance = await readContract(wagmiConfig, {
      address: tokenAddress,
      abi: erc20Abi,
      functionName: 'allowance',
      args: [owner, spender],
    })

    return allowance >= BigInt(amount)
  } catch (error) {
    console.error('Error checking token allowance:', error)
    return false
  }
}
