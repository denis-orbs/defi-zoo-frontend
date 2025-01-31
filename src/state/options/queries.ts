import { readContracts } from '@wagmi/core'
import BigNumber from 'bignumber.js'
import { Address, erc20Abi } from 'viem'

import { CONTRACTS } from '@/config'
import { optionsAbi } from '@/constant/abi'
import { wagmiConfig } from '@/wallets/rainbowkit'

import { OptionsData, OptionsUserData } from './types'

export const fetchOptionsData = async ({ chainId }: { chainId: number }): Promise<OptionsData> => {
  const optionsAddress = CONTRACTS.optionsToken[chainId]

  try {
    const contracts = [
      {
        address: optionsAddress,
        abi: optionsAbi,
        functionName: 'discount',
      },
      {
        address: optionsAddress,
        abi: optionsAbi,
        functionName: 'veMaxDiscount',
      },
      {
        address: optionsAddress,
        abi: optionsAbi,
        functionName: 'paymentToken',
      },
      {
        address: optionsAddress,
        abi: optionsAbi,
        functionName: 'getDiscountedPrice',
        args: [BigInt('1000000000000000000'), BigInt(0)],
      },
      {
        address: optionsAddress,
        abi: optionsAbi,
        functionName: 'getDiscountedPrice',
        args: [BigInt('1000000000000000000'), BigInt(40)],
      },
      {
        address: optionsAddress,
        abi: optionsAbi,
        functionName: 'lockDurationForMinLpDiscount',
      },
      {
        address: optionsAddress,
        abi: optionsAbi,
        functionName: 'lockDurationForMaxLpDiscount',
      },
      {
        address: optionsAddress,
        abi: optionsAbi,
        functionName: 'minLPDiscount',
      },
      {
        address: optionsAddress,
        abi: optionsAbi,
        functionName: 'maxLPDiscount',
      },
      {
        address: optionsAddress,
        abi: optionsAbi,
        functionName: 'getDiscountedPrice',
        args: [BigInt('1000000000000000000'), BigInt(50)],
      },
      {
        address: optionsAddress,
        abi: optionsAbi,
        functionName: 'gauge',
      },
      {
        address: optionsAddress,
        abi: optionsAbi,
        functionName: 'getSlopeInterceptForLpDiscount',
      },
    ] as const

    const [
      discount,
      veDiscount,
      paymentToken,
      veDiscountPrice,
      discountPrice,
      lockDurationForMinLpDiscount,
      lockDurationForMaxLpDiscount,
      minLPDiscount,
      maxLPDiscount,
      getPaymentTokenAmountForExerciseLp,
      gaugeAddress,
      slopeInterceptForLpDiscount,
    ] = await readContracts(
      wagmiConfig,
      // @ts-ignore
      {
        contracts,
        allowFailure: false,
      },
    )

    return {
      discount: new BigNumber(discount.toString()),
      veDiscount: new BigNumber(veDiscount.toString()),
      paymentToken,
      veDiscountPrice: new BigNumber(veDiscountPrice.toString()),
      discountPrice: new BigNumber(discountPrice.toString()),
      lockDurationForMinLpDiscount: new BigNumber(lockDurationForMinLpDiscount.toString()),
      lockDurationForMaxLpDiscount: new BigNumber(lockDurationForMaxLpDiscount.toString()),
      slopeInterceptForLpDiscount: [
        new BigNumber(slopeInterceptForLpDiscount[0].toString()),
        new BigNumber(slopeInterceptForLpDiscount[1].toString()),
      ],
      minLPDiscount: new BigNumber(minLPDiscount.toString()),
      maxLPDiscount: new BigNumber(maxLPDiscount.toString()),
      getPaymentAmountToExerciseLp: new BigNumber(getPaymentTokenAmountForExerciseLp.toString()),
      gaugeAddress,
    }
  } catch (error) {
    console.error('Error fetching options data:', error)
    throw error
  }
}

export const fetchOptionsUserData = async ({
  chainId,
  account,
  paymentToken,
}: {
  chainId: number
  account: Address
  paymentToken: Address
}): Promise<OptionsUserData> => {
  const optionsAddress = CONTRACTS.optionsToken[chainId]

  const contracts = [
    // Allowance
    {
      address: paymentToken,
      abi: erc20Abi,
      functionName: 'allowance',
      args: [account, optionsAddress],
    },
    // Payment token balance
    {
      address: paymentToken,
      abi: erc20Abi,
      functionName: 'balanceOf',
      args: [account],
    },
    // Options token balance
    {
      address: optionsAddress,
      abi: erc20Abi,
      functionName: 'balanceOf',
      args: [account],
    },
  ] as const

  const [allowance, paymentBalance, optionsBalance] = await readContracts(wagmiConfig, {
    contracts,
    allowFailure: false,
  })

  return {
    userAllowances: new BigNumber(allowance.toString()),
    userTokenBalances: [new BigNumber(paymentBalance.toString()), new BigNumber(optionsBalance.toString())],
  }
}
