import { getBalance, GetBalanceReturnType, readContract, readContracts } from '@wagmi/core'
import BigNumber from 'bignumber.js'
import { Address, erc20Abi, formatUnits, parseUnits } from 'viem'

import { getCorrectChainId, serviceUrls } from '@/config'
import { NATIVE_CURRENCY, WRAPPED_NATIVE } from '@/config/tokens'
import { sanityCheck } from '@/lib/sanityCheck'
import { wagmiConfig } from '@/lib/wagmi'

import { Asset } from './types'

/**
 * Fetches the initial list of assets from the backend API.
 * This is the primary and fastest source of asset data.
 *
 * @param {Object} params - The parameters for fetching assets
 * @param {number} params.chainId - The blockchain network ID
 * @returns {Promise<Asset[]>} A promise that resolves to an array of assets
 * @throws {Error} If the network request fails
 */
export async function fetchAssets({ chainId }: { chainId: number }): Promise<Asset[]> {
  const correctChainId = getCorrectChainId(chainId)
  const response = await fetch(`${serviceUrls[correctChainId].backend}/tracking/assets`)
  if (!response.ok) {
    throw new Error('Failed to fetch assets, Network response was not ok')
  }
  const assets = await response.json()
  // todo: figure out a better way to handle native assets
  const nativeAsset = {
    ...NATIVE_CURRENCY[correctChainId],
    price: assets.find(asset => asset.address === NATIVE_CURRENCY[correctChainId].address)?.price,
  }
  return [nativeAsset, ...assets]
}

/**
 * Verifies the base assets against a trusted source and performs sanity checks.
 * This is a secondary verification step that runs in the background.
 *
 * @param {Object} params - The parameters for asset verification
 * @param {number} params.chainId - The blockchain network ID
 * @param {Asset[]} params.baseAssets - The initial assets to verify
 * @returns {Promise<Asset[]>} A promise that resolves to the verified assets
 * @remarks
 * - Includes a 10-second artificial delay for testing purposes
 * - Falls back to baseAssets if verification fails
 * - Uses sanityCheck utility to validate asset data
 */
export async function fetchVerifiedAssets({
  chainId,
  baseAssets,
}: {
  chainId: number
  baseAssets: Asset[]
}): Promise<{ assets: Asset[]; hasChanges: boolean }> {
  try {
    const correctChainId = getCorrectChainId(chainId)
    // Early return if no assets or chainId mismatch
    if (!baseAssets.length || baseAssets?.some(asset => asset.chainId !== correctChainId)) {
      console.warn('Chain ID mismatch or no assets, skipping verification')
      return { assets: baseAssets, hasChanges: false }
    }

    const trustedListResponse = await fetch(`${serviceUrls[correctChainId].listRepo}/tokens/${correctChainId}.json`)
    if (!trustedListResponse.ok) {
      console.warn('Failed to fetch trusted assets list for verification.')
      return { assets: baseAssets, hasChanges: false }
    }
    const trustedAssets = await trustedListResponse.json()
    const verifiedAssets = sanityCheck(baseAssets, trustedAssets)
    // If the length of the verified assets is not equal to the length of the trusted assets, then there are changes
    return { assets: verifiedAssets, hasChanges: verifiedAssets.length !== trustedAssets.length }
  } catch (error) {
    console.error('Error during asset verification:', error)
    return { assets: baseAssets, hasChanges: false }
  }
}

/**
 * Fetches the native currency balance for a given account.
 *
 * @param {Object} params - The parameters for fetching native balance
 * @param {number} params.chainId - The blockchain network ID
 * @param {Asset[]} params.assets - The list of assets to search for wrapped native token
 * @param {Address} [params.account] - The account address to check balance for
 * @returns {Promise<Asset>} A promise that resolves to the native currency asset with balance
 */
export async function fetchUserNativeBalance({
  chainId,
  assets,
  account,
}: {
  chainId: number
  assets: Asset[]
  account?: Address
}): Promise<Asset> {
  const correctChainId = getCorrectChainId(chainId)
  const wrappedNative = assets.find(
    asset => asset.address?.toLowerCase() === WRAPPED_NATIVE[correctChainId].address?.toLowerCase(),
  )
  if (!account) {
    return {
      ...NATIVE_CURRENCY[correctChainId],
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
    ...NATIVE_CURRENCY[correctChainId],
    balance: new BigNumber(nativeBalance),
    formattedBalance: new BigNumber(formatUnits(response.value, NATIVE_CURRENCY[correctChainId].decimals)).toFixed(10),
    price: wrappedNative?.price,
  }
}

/**
 * Fetches all balances for a given account.
 *
 * @param {Object} params - The parameters for fetching balances
 * @param {Address} [params.account] - The account address to check balances for
 * @returns {Promise<GetBalanceReturnType>} A promise that resolves to the balance information
 */
export async function fetchUserBalances({ account }: { account?: Address }): Promise<GetBalanceReturnType> {
  const response = await getBalance(wagmiConfig, {
    address: account,
  })
  return response
}

/**
 * Fetches token balances for all assets for a given account.
 *
 * @param {Object} params - The parameters for fetching asset balances
 * @param {Asset[]} params.assets - The list of assets to check balances for
 * @param {Address} [params.account] - The account address to check balances for
 * @returns {Promise<Asset[]>} A promise that resolves to the assets with updated balances
 */
export async function fetchUserAssets({
  assets,
  account,
  chainId,
}: {
  assets: Asset[]
  account?: Address
  chainId: number
}): Promise<Asset[]> {
  const correctChainId = getCorrectChainId(chainId)
  // Filter out the native currency
  const nonNativeAssets = assets.filter(asset => asset.address !== NATIVE_CURRENCY[correctChainId].address)
  const calls = nonNativeAssets.map(asset => ({
    address: asset.address,
    abi: erc20Abi,
    functionName: 'balanceOf',
    args: [account],
  }))
  console.log('calls', calls)
  // TODO: When switching type to strict we can get rid of the excessively deep type instantiation error
  // @ts-ignore - Ignore type checking for the contract calls
  const response = await readContracts(wagmiConfig, { contracts: calls })
  console.log('response', response)
  const results = response.map((result, index) => ({
    ...nonNativeAssets[index],
    balance: new BigNumber(result.result.toString()),
    formattedBalance: result.result?.toString()
      ? new BigNumber(formatUnits(result.result as bigint, nonNativeAssets[index].decimals)).toFixed(10)
      : undefined,
  }))
  return results
}

/**
 * Checks if a token has sufficient allowance for a spender.
 *
 * @param {Object} params - The parameters for checking allowance
 * @param {Address} params.tokenAddress - The token contract address
 * @param {Address} params.owner - The token owner's address
 * @param {Address} params.spender - The address to check allowance for
 * @param {string} params.amount - The amount to check allowance against
 * @returns {Promise<boolean>} A promise that resolves to true if allowance is sufficient
 */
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

    // Get token decimals
    const decimals = await readContract(wagmiConfig, {
      address: tokenAddress,
      abi: erc20Abi,
      functionName: 'decimals',
    })

    const amountInWei = parseUnits(amount, decimals)

    return allowance >= amountInWei
  } catch (error) {
    console.error('Error checking token allowance:', error)
    return false
  }
}

/**
 * Fetches token data by address.
 *
 * @param {Object} params - The parameters for fetching token data
 * @param {Address} params.address - The token contract address
 * @param {number} params.chainId - The blockchain network ID
 * @returns {Promise<Asset>} A promise that resolves to the token data
 */
// @ts-ignore - Ignore deep type instantiation error for contract calls
export async function fetchTokenByAddress({ address, chainId }: { address: Address; chainId: number }): Promise<Asset> {
  try {
    const [name, symbol, decimals] = await readContracts(wagmiConfig, {
      contracts: [
        {
          address,
          abi: erc20Abi,
          functionName: 'name',
        },
        {
          address,
          abi: erc20Abi,
          functionName: 'symbol',
        },
        {
          address,
          abi: erc20Abi,
          functionName: 'decimals',
        },
      ],
    })

    return {
      address,
      chainId,
      name: name.result as string,
      symbol: symbol.result as string,
      decimals: decimals.result as number,
      logoURI: '/images/unknown-token.png',
      balance: new BigNumber(0),
      formattedBalance: '0',
      isNative: false,
    }
  } catch (error) {
    console.error('Error fetching token data:', error)
    throw new Error('Failed to fetch token data')
  }
}
