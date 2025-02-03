import { readContracts } from '@wagmi/core'

import { gammaHypervisorAbi } from '@/constant/abi/fusion'
import { Pool } from '@/state/pools/types'
import { wagmiConfig } from '@/wallets/rainbowkit'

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
        ],
    })

    if (!values?.length) return null

    const [baseLower, baseUpper, currentTick] = values.map(v => v.result)
    if (!baseLower || !baseUpper || !currentTick) return null

    const lowerValue = 1.0001 ** Number(baseLower - currentTick)
    const upperValue = 1.0001 ** Number(baseUpper - currentTick)

    return {
      type: pool.title,
      title: pool.title,
      address: pool.address,
      min: lowerValue,
      max: upperValue,
    }
  } catch (error) {
    console.error('Error fetching Gamma pool range:', error)
    return null
  }
}
