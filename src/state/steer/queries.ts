import { readContracts } from '@wagmi/core'
import { Address, formatUnits, parseUnits } from 'viem'

import { CONTRACTS } from '@/config'
import { gammaUniProxyAbi } from '@/constant/abi/fusion'
import { Pool } from '@/state/pools/types'
import { wagmiConfig } from '@/wallets/rainbowkit'

export const fetchSteerPoolRange = async ({ strategy, chainId }: { strategy: Pool; chainId: number }) => {
  if (!strategy?.address) return null

  try {
    // Get deposit amounts for both tokens
    const depositAmounts = await readContracts(wagmiConfig, {
      contracts:
        // @ts-ignore
        [
          {
            address: CONTRACTS.gammaUniProxy[chainId],
            abi: gammaUniProxyAbi,
            functionName: 'getDepositAmount',
            args: [
              strategy.address as Address,
              strategy.token0.address as Address,
              parseUnits('1', strategy.token0.decimals),
            ],
            chainId,
          },
          {
            address: CONTRACTS.gammaUniProxy[chainId],
            abi: gammaUniProxyAbi,
            functionName: 'getDepositAmount',
            args: [
              strategy.address as Address,
              strategy.token1.address as Address,
              parseUnits('1', strategy.token1.decimals),
            ],
            chainId,
          },
        ],
    })

    if (!depositAmounts?.length) return null

    // Calculate min/max from deposit amounts
    const token0DepositAmount = {
      min: Number(formatUnits(depositAmounts[0].result[0], strategy.token1.decimals)),
      max: Number(formatUnits(depositAmounts[0].result[1], strategy.token1.decimals)),
    }

    const token1DepositAmount = {
      min: Number(formatUnits(depositAmounts[1].result[0], strategy.token0.decimals)),
      max: Number(formatUnits(depositAmounts[1].result[1], strategy.token0.decimals)),
    }

    // Use the deposit ratios to determine range
    const min = token0DepositAmount.min / token1DepositAmount.max
    const max = token0DepositAmount.max / token1DepositAmount.min

    return {
      type: strategy.title,
      title: strategy.title,
      address: strategy.address,
      min,
      max,
    }
  } catch (error) {
    console.error('Error fetching Steer pool range:', error)
    return null
  }
}
