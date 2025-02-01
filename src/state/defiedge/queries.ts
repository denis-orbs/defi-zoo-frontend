import { simulateContract } from '@wagmi/core'
import { Address } from 'viem'

import { defiedgeStrategyAbi } from '@/constant/abi/fusion'
import { fromWei } from '@/lib/utils'
import { Pool } from '@/state/pools/types'
import { wagmiConfig } from '@/wallets/rainbowkit'

/**
 * Fetches Defiedge strategy information including prices and TWAP status
 */
export const fetchDefiedgeStrategyInfo = async ({ pool }: { pool: Pool }) => {
  try {
    // Get factory address
    // const factory = await readContract(wagmiConfig, {
    //   address: pool.address as Address,
    //   abi: defiedgeStrategyAbi,
    //   functionName: 'factory',
    // })

    // TODO: Check against factory address? V1 code had a factory address hardcoded against this
    const isTwap = true

    let token0Price = 0
    let token1Price = 0

    if (isTwap) {
      // Get AUM with fees
      const { result: aumWithFees } = await simulateContract(wagmiConfig, {
        address: pool.address as Address,
        abi: defiedgeStrategyAbi,
        functionName: 'getAUMWithFees',
        args: [false],
      })

      const amount0 = fromWei(aumWithFees[0], pool.token0.decimals)
      const amount1 = fromWei(aumWithFees[1], pool.token1.decimals)

      if (amount0 && amount1) {
        token0Price = amount0.div(amount1).toNumber()
        token1Price = amount1.div(amount0).toNumber()
      }
    }

    return {
      type: pool.title,
      title: pool.title,
      address: pool.address,
      isTwap,
      token0Price,
      token1Price,
    }
  } catch (error) {
    console.error('Error fetching Defiedge strategy info:', error)
    return null
  }
}
