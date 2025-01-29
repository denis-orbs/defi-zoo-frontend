import { getBalance, GetBalanceReturnType, readContract, readContracts } from '@wagmi/core'
import BigNumber from 'bignumber.js'
import { Address, erc20Abi, formatUnits } from 'viem'

import { serviceUrls } from '@/config'
import { NATIVE_CURRENCY, WRAPPED_NATIVE } from '@/config/tokens'
import { wagmiConfig } from '@/wallets/rainbowkit'

import { Asset } from './types'

export async function fetchAssets({ chainId }: { chainId: number }): Promise<Asset[]> {
  const response = await fetch(`${serviceUrls[chainId].backend}/tracking/assets`)
  console.log(response)
  if (!response.ok) {
    throw new Error('Failed to fetch assets, Network response was not ok')
  }
  return response.json()
}

export async function fetchUserNativeBalance({
  chainId,
  assets,
  account,
}: {
  chainId: number
  assets: Asset[]
  account?: Address
}): Promise<Asset> {
  const wrappedNative = assets.find(
    asset => asset.address?.toLowerCase() === WRAPPED_NATIVE[chainId].address?.toLowerCase(),
  )
  if (!account) {
    console.log('no account')
    console.log({
      ...NATIVE_CURRENCY[chainId],
      balance: new BigNumber(0),
      formattedBalance: '0',
      price: wrappedNative?.price,
    })
    return {
      ...NATIVE_CURRENCY[chainId],
      balance: new BigNumber(0),
      formattedBalance: '0',
      price: wrappedNative?.price,
    }
  }

  const response = await getBalance(wagmiConfig, {
    address: account,
  })

  const nativeBalance = response?.value.toString()

  return {
    ...NATIVE_CURRENCY[chainId],
    balance: new BigNumber(nativeBalance),
    formattedBalance: formatUnits(response.value, NATIVE_CURRENCY[chainId].decimals),
    price: wrappedNative?.price,
  }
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
