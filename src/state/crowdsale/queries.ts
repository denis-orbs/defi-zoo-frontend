import { readContracts } from '@wagmi/core'
import { Address, formatUnits, zeroAddress } from 'viem'

import { SupportedChainIds } from '@/config/chains'
import CONTRACTS from '@/config/contracts'
import idoConfig, { getIdoConfig } from '@/config/ido'
import { crowdsaleAbi, pointsListAbi } from '@/constant/abi'
import { wagmiConfig } from '@/lib/wagmi'
import { Asset } from '@/state/assets/types'

import { Crowdsale, CrowdsaleUserInfo } from './types'

/**
 * Fetches basic information about a crowdsale
 */
export async function fetchCrowdsaleInfo({
  chainId,
  assets,
}: {
  chainId: number
  assets?: Asset[]
}): Promise<Omit<Crowdsale, 'account'>> {
  // Check if there's a contract address available
  const contractAddress = CONTRACTS.crowdsale[chainId]
  const config = getIdoConfig(chainId as SupportedChainIds)

  // If no contract but we have a config with startDate, create a fallback crowdsale object
  if ((!contractAddress || contractAddress === zeroAddress) && config?.startDate) {
    const startTime = Math.floor(config.startDate.getTime() / 1000)
    // Set end time to 30 days after start time as default if not specified
    const endTime = startTime + 30 * 24 * 60 * 60

    return {
      address: zeroAddress,
      token: config.offeringToken?.address || zeroAddress,
      veToken: zeroAddress,
      startTime,
      endTime,
      usePointList: false,

      // Default values for amounts
      totalTokens: '0',
      rate: '0',
      goal: '0',
      commitmentsTotal: '0',
      finalized: false,
      withdrawalsEnabled: false,

      // Contract addresses
      paymentCurrency: config.fundraisingToken?.address || zeroAddress,
      pointList: zeroAddress,
      isOpen: false,
      auctionEnded: false,
      auctionSuccessful: false,
      wallet: zeroAddress,

      // Token objects from config
      offeringToken: config.offeringToken,
      paymentToken: config.fundraisingToken,
    }
  }

  // If no contract and no config with startDate, throw error
  if (!contractAddress || contractAddress === zeroAddress) {
    throw new Error('No crowdsale contract available for this chain')
  }

  try {
    const results = await readContracts(wagmiConfig, {
      contracts:
        // @ts-ignore
        [
          {
            address: CONTRACTS.crowdsale[chainId],
            abi: crowdsaleAbi,
            functionName: 'getBaseInformation',
          },
          {
            address: CONTRACTS.crowdsale[chainId],
            abi: crowdsaleAbi,
            functionName: 'marketInfo',
          },
          {
            address: CONTRACTS.crowdsale[chainId],
            abi: crowdsaleAbi,
            functionName: 'marketPrice',
          },
          {
            address: CONTRACTS.crowdsale[chainId],
            abi: crowdsaleAbi,
            functionName: 'marketStatus',
          },
          {
            address: CONTRACTS.crowdsale[chainId],
            abi: crowdsaleAbi,
            functionName: 'paymentCurrency',
          },
          {
            address: CONTRACTS.crowdsale[chainId],
            abi: crowdsaleAbi,
            functionName: 'pointList',
          },
          {
            address: CONTRACTS.crowdsale[chainId],
            abi: crowdsaleAbi,
            functionName: 'isOpen',
          },
          {
            address: CONTRACTS.crowdsale[chainId],
            abi: crowdsaleAbi,
            functionName: 'auctionEnded',
          },
          {
            address: CONTRACTS.crowdsale[chainId],
            abi: crowdsaleAbi,
            functionName: 'auctionSuccessful',
          },
        ],
    })

    // Extract results
    const baseInfo = results[0]?.result as [Address, bigint, bigint, boolean]
    const marketInfo = results[1]?.result as [bigint, bigint, bigint]
    const marketPrice = results[2]?.result as [bigint, bigint]
    const marketStatus = results[3]?.result as [bigint, boolean, boolean]
    const paymentCurrency = results[4]?.result as Address
    const pointList = results[5]?.result as Address
    const isOpen = results[6]?.result as boolean
    const auctionEnded = results[7]?.result as boolean
    const auctionSuccessful = results[8]?.result as boolean

    // Find token objects by address
    const tokenAddress = baseInfo[0]
    const paymentTokenAddress = paymentCurrency
    // Get token objects - first try to match with protocol token
    const offeringToken =
      idoConfig[chainId]?.offeringToken?.address.toLowerCase() === tokenAddress.toLowerCase()
        ? idoConfig[chainId]?.offeringToken
        : undefined

    // Improved payment token lookup - first check assets array
    const paymentToken =
      assets?.find(asset => asset.address.toLowerCase() === paymentTokenAddress.toLowerCase()) ||
      (paymentTokenAddress &&
      idoConfig[chainId]?.fundraisingToken?.address.toLowerCase() === paymentTokenAddress.toLowerCase()
        ? idoConfig[chainId]?.fundraisingToken
        : undefined)

    // Get decimals from token objects
    const offeringDecimals = offeringToken?.decimals || 18
    const paymentDecimals = paymentToken?.decimals || 18

    // Format amounts as strings with proper decimals
    const totalTokens = formatUnits(marketInfo[2], offeringDecimals)
    const rate = formatUnits(marketPrice[0], paymentDecimals)
    const goal = formatUnits(marketPrice[1], paymentDecimals)
    const commitmentsTotal = formatUnits(marketStatus[0], paymentDecimals)

    // Use the usePointList value from marketStatus as it's the current state
    // baseInfo[3] is the initial setting, but marketStatus[2] is the current state
    const usePointList = marketStatus[2]

    return {
      address: CONTRACTS.crowdsale[chainId],
      token: baseInfo[0],
      veToken: baseInfo[0], // This might need to be fetched separately
      startTime: Number(baseInfo[1]),
      endTime: Number(baseInfo[2]),
      usePointList, // Use the value from marketStatus instead of baseInfo

      // Market info with proper decimals as strings
      totalTokens,

      // Market price with proper decimals as strings
      rate,
      goal,

      // Market status with proper decimals as strings
      commitmentsTotal,
      finalized: marketStatus[1],
      withdrawalsEnabled: false,

      // Other info
      paymentCurrency,
      pointList,
      isOpen,
      auctionEnded,
      auctionSuccessful,
      wallet: '0x' as Address, // This might need to be fetched separately

      // Token objects
      offeringToken,
      paymentToken,
    }
  } catch (error) {
    console.error('Error fetching crowdsale info:', error)
    throw error
  }
}

/**
 * Fetches user-specific information for a crowdsale
 */
export async function fetchCrowdsaleUserInfo({
  chainId,
  account,
  crowdsale,
}: {
  chainId: number
  account: Address
  crowdsale: Omit<Crowdsale, 'account'>
}): Promise<CrowdsaleUserInfo> {
  try {
    const results = await readContracts(wagmiConfig, {
      contracts:
        // @ts-ignore
        [
          {
            address: CONTRACTS.crowdsale[chainId],
            abi: crowdsaleAbi,
            functionName: 'commitments',
            args: [account],
          },
          {
            address: CONTRACTS.crowdsale[chainId],
            abi: crowdsaleAbi,
            functionName: 'claimed',
            args: [account],
          },
          {
            address: CONTRACTS.pointsList[chainId],
            abi: pointsListAbi,
            functionName: 'isInList',
            args: [account],
          },
          {
            address: CONTRACTS.pointsList[chainId],
            abi: pointsListAbi,
            functionName: 'points',
            args: [account],
          },
          {
            address: CONTRACTS.pointsList[chainId],
            abi: pointsListAbi,
            functionName: 'totalPoints',
            args: [],
          },
          {
            address: CONTRACTS.crowdsale[chainId],
            abi: crowdsaleAbi,
            functionName: 'tokensClaimable',
            args: [account],
          },
        ],
    })
    // Extract results with null/undefined checks
    const commitment = (results[0]?.result as bigint) || 0n
    const claimed = (results[1]?.result as bigint) || 0n
    const isWhitelisted = (results[2]?.result as boolean) || false
    const points = (results[3]?.result as bigint) || 0n
    const totalPoints = (results[4]?.result as bigint) || 0n
    const tokensClaimable = (results[5]?.result as bigint) || 0n
    // Get decimals from token objects
    const paymentDecimals = crowdsale.paymentToken?.decimals || 6
    const offeringDecimals = crowdsale.offeringToken?.decimals || 18

    // Format the points with proper decimals - points are the total amount user can commit
    let allocationAmount = '0'
    if (points > 0n) {
      allocationAmount = formatUnits(points, paymentDecimals)
    }

    // Calculate remaining allocation (allocation remaining = total allocation - already committed)
    const committedAmount = formatUnits(commitment, paymentDecimals)
    const remainingValue = Math.max(0, parseFloat(allocationAmount) - parseFloat(committedAmount))
    let allocationRemaining = remainingValue.toString()

    // For display purposes, ensure we're not using scientific notation
    // but preserve the actual small values
    if (remainingValue > 0 && remainingValue.toString().includes('e')) {
      // If it would be shown in scientific notation, format it to a fixed number of decimal places
      allocationRemaining = remainingValue.toFixed(paymentDecimals)
      // Remove trailing zeros
      allocationRemaining = allocationRemaining.replace(/\.?0+$/, '')
    }

    // Calculate token amount based on commitment and rate
    const tokenAmount = formatUnits(tokensClaimable, offeringDecimals)

    return {
      commitment: committedAmount,
      claimed: formatUnits(claimed, offeringDecimals),
      isWhitelisted,
      points: points.toString(),
      tokenAmount,
      totalPoints: totalPoints.toString(),
      allocationAmount,
      allocationRemaining,
    }
  } catch (error) {
    console.error('Error fetching crowdsale user info:', error)
    return {
      commitment: '0',
      claimed: '0',
      isWhitelisted: false,
      points: '0',
      tokenAmount: '0',
      totalPoints: '0',
      allocationAmount: '0',
      allocationRemaining: '0',
    }
  }
}
