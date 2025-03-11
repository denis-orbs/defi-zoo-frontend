import { readContract, readContracts } from '@wagmi/core'
import { Address } from 'viem'

import { CONTRACTS } from '@/config'
import { gammaHypervisorAbi, gammaUniProxyAbi } from '@/constant/abi/fusion'
import { wagmiConfig } from '@/lib/wagmi'
import { Pool } from '@/state/pools/types'

/**
 * Fetches Gamma pool range information including base lower/upper bounds and current tick
 */
export const fetchGammaPoolRange = async ({ pool }: { pool: Pool }) => {
  console.log('about to check pool range', pool)
  try {
    const values = await readContracts(wagmiConfig, {
      contracts:
        // @ts-ignore
        [
          {
            address: pool.address,
            abi: gammaHypervisorAbi,
            functionName: 'baseLower',
          },
          {
            address: pool.address,
            abi: gammaHypervisorAbi,
            functionName: 'baseUpper',
          },
          {
            address: pool.address,
            abi: gammaHypervisorAbi,
            functionName: 'currentTick',
          },
          {
            address: pool.address,
            abi: gammaHypervisorAbi,
            functionName: 'fee',
          },
          {
            address: pool.address,
            abi: gammaHypervisorAbi,
            functionName: 'tickSpacing',
          },
        ],
    })

    if (!values?.length) return null

    const [baseLower, baseUpper, currentTick, fee, tickSpacing] = values.map(v => v.result)
    if (!baseLower || !baseUpper || !currentTick) return null

    const lowerValue = 1.0001 ** Number(baseLower - currentTick)
    const upperValue = 1.0001 ** Number(baseUpper - currentTick)

    return {
      type: pool.title,
      title: pool.title,
      address: pool.address,
      min: lowerValue,
      max: upperValue,
      tickSpacing,
      currentTick,
      fee,
    }
  } catch (error) {
    console.error('Error fetching Gamma pool range:', error)
    return null
  }
}

/**
 * Fetches optimal deposit amount for the paired token in a Gamma pool
 */
export const fetchGammaDepositAmount = async ({
  pool,
  tokenAddress,
  amount,
  chainId,
}: {
  pool: Pool
  tokenAddress: Address
  amount: bigint
  chainId: number
}) => {
  try {
    const proxyAddress = CONTRACTS.gammaUniProxy[chainId] as Address

    const result = await readContract(wagmiConfig, {
      address: proxyAddress,
      abi: gammaUniProxyAbi,
      functionName: 'getDepositAmount',
      args: [pool.address, tokenAddress, amount],
    })

    return result
  } catch (error) {
    console.error('Error fetching Gamma deposit amount:', error)
    return null
  }
}
