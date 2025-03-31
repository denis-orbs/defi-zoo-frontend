import { readContract, readContracts } from '@wagmi/core'
import { Address } from 'viem'

import { CONTRACTS } from '@/config'
import { gammaMultipositionManagerAbi, uniProxyV2Abi } from '@/constant/abi'
import { gammaHypervisorAbi, gammaUniProxyAbi } from '@/constant/abi/fusion'
import { wagmiConfig } from '@/lib/wagmi'
import { Pool } from '@/state/pools/types'

/**
 * Fetches Gamma pool range information including base lower/upper bounds and current tick
 */
export const fetchGammaPoolRange = async ({ pool }: { pool: Pool }) => {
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
      baseLower,
      baseUpper,
    }
  } catch (error) {
    console.error('Error fetching Gamma pool range:', error)
    return null
  }
}

export const fetchGammaV4PoolRange = async ({ pool }: { pool: Pool }) => {
  try {
    const values = await readContracts(wagmiConfig, {
      // @ts-ignore
      contracts: [
        {
          address: pool.address,
          abi: gammaMultipositionManagerAbi,
          functionName: 'getPositions',
        },
        {
          address: pool.address,
          abi: gammaMultipositionManagerAbi,
          functionName: 'currentTicks',
        },
      ],
    })

    if (!values?.length) return null

    const [positionsData, ticksData] = values
    if (!positionsData.result || !ticksData.result) return null

    // Properly type the results from the contract calls
    const positionsResult = positionsData.result as [any[], any[]]
    const currentTicks = ticksData.result as number[]

    const positions = positionsResult[0]

    // Make sure we have valid data before proceeding
    if (positions.length > 0 && currentTicks.length > 0) {
      const basePosition = positions[0]
      const currentTick = currentTicks[0]

      const baseLower = basePosition.lowerTick
      const baseUpper = basePosition.upperTick
      const { fee } = basePosition.poolKey
      const { tickSpacing } = basePosition.poolKey

      // Calculate the actual price ratios
      const lowerPrice = 1.0001 ** baseLower
      const upperPrice = 1.0001 ** baseUpper
      const currentPrice = 1.0001 ** currentTick

      // Calculate relative ratios to current price
      const lowerValue = lowerPrice / currentPrice
      const upperValue = upperPrice / currentPrice

      return {
        type: pool.title,
        title: pool.title,
        address: pool.address,
        min: lowerValue,
        max: upperValue,
        tickSpacing,
        currentTick,
        fee,
        baseLower,
        baseUpper,
      }
    }

    return null
  } catch (error) {
    console.error('Error fetching Gamma V4 pool range:', error)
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
    // This will need to change in the future when its powered from the pair
    const isV4Pool = pool.v4PoolId !== undefined
    const gammaUniV1 = CONTRACTS.gammaUniProxy[chainId] as Address
    const gammaUniV2 = CONTRACTS.gammaUniProxyV2[chainId] as Address
    const proxyAddress = isV4Pool ? gammaUniV2 : gammaUniV1
    const abi = isV4Pool ? uniProxyV2Abi : gammaUniProxyAbi

    const result = await readContract(wagmiConfig, {
      address: proxyAddress,
      abi,
      functionName: 'getDepositAmount',
      args: [pool.address, tokenAddress, amount],
    })

    return result
  } catch (error) {
    console.error('Error fetching Gamma deposit amount:', error)
    return null
  }
}
