import { readContract } from '@wagmi/core'
import { Address } from 'viem'

import { CONTRACTS, FeatureFlag, isFeatureEnabled } from '@/config'
import { DEFAULT_SLIPPAGE_TOLERANCE } from '@/config/integral/constants'
import { gammaIntegralUniProxyAbi, gammaMultipositionManagerAbi, uniProxyV2Abi } from '@/constant/abi'
import { gammaClearingAbi, gammaHypervisorAbi, gammaUniProxyAbi } from '@/constant/abi/fusion'
import { successToast } from '@/lib/notify'
import { wagmiConfig } from '@/lib/wagmi'
import { Pool } from '@/state/pools/types'
import { writeAndWatchContract } from '@/state/transactions'

/**
 * Adds liquidity to a Gamma V3 pool with deposit limit handling
 */
export const addLiquidityToGammaV3Pool = async ({
  pool,
  amount0Wei,
  amount1Wei,
  account,
  chainId,
}: {
  pool: Pool
  amount0Wei: bigint
  amount1Wei: bigint
  account: Address
  chainId: number
}) => {
  const isAlgebraIntegralEnabled = isFeatureEnabled(chainId, FeatureFlag.AlgebraIntegral)

  // Get clearing contract address
  const clearingAddress = await readContract(wagmiConfig, {
    address: CONTRACTS.gammaUniProxy[chainId] as Address,
    abi: gammaUniProxyAbi,
    functionName: 'clearance',
  })

  if (!isAlgebraIntegralEnabled) {
    // Check deposit limits
    const positions = await readContract(wagmiConfig, {
      address: clearingAddress,
      abi: gammaClearingAbi,
      functionName: 'positions',
      args: [pool.address],
    })

    const deposit0Max = positions[8] // deposit0Max from positions
    const deposit1Max = positions[9] // deposit1Max from positions

    // Calculate number of chunks needed
    const amount0Num = Number(amount0Wei)
    const amount1Num = Number(amount1Wei)
    const deposit0MaxNum = Number(deposit0Max)
    const deposit1MaxNum = Number(deposit1Max)

    const chunksNeeded0 = Math.ceil(amount0Num / deposit0MaxNum)
    const chunksNeeded1 = Math.ceil(amount1Num / deposit1MaxNum)
    const totalChunks = Math.max(chunksNeeded0, chunksNeeded1)

    if (totalChunks > 1) {
      successToast(`Your request is above Gamma max deposit. Your deposit is split in ${totalChunks} transactions`)

      // Handle chunked deposits
      for (let i = 1; i <= totalChunks; i++) {
        const chunk0 = amount0Num > deposit0MaxNum * i ? deposit0MaxNum : amount0Num - deposit0MaxNum * (i - 1)
        const chunk1 = amount1Num > deposit1MaxNum * i ? deposit1MaxNum : amount1Num - deposit1MaxNum * (i - 1)

        await writeAndWatchContract({
          address: CONTRACTS.gammaUniProxy[chainId] as Address,
          abi: gammaUniProxyAbi,
          functionName: 'deposit',
          args: [BigInt(Math.max(chunk0, 0)), BigInt(Math.max(chunk1, 0)), account, pool.address, [0n, 0n, 0n, 0n]],
          title: `Add Liquidity (${i}/${totalChunks})`,
          description: `Adding liquidity to ${pool.symbol}`,
        })
      }
      return true
    }
  }

  // Single deposit
  return await writeAndWatchContract({
    address: CONTRACTS.gammaUniProxy[chainId] as Address,
    abi: isAlgebraIntegralEnabled ? gammaIntegralUniProxyAbi : gammaUniProxyAbi,
    functionName: 'deposit',
    args: isAlgebraIntegralEnabled
      ? [amount0Wei, amount1Wei, account, pool.address, [0n, 0n, 0n, 0n], DEFAULT_SLIPPAGE_TOLERANCE]
      : [amount0Wei, amount1Wei, account, pool.address, [0n, 0n, 0n, 0n]],
    title: 'Add Liquidity',
    description: `Adding liquidity to ${pool.symbol}`,
  })
}

/**
 * Adds liquidity to a Gamma V4 pool using MultiPositionManager
 */
export const addLiquidityToGammaV4Pool = async ({
  pool,
  amount0Wei,
  amount1Wei,
  account,
  chainId,
}: {
  pool: Pool
  amount0Wei: bigint
  amount1Wei: bigint
  account: Address
  chainId: number
}) => {
  try {
    // Using the V2 proxy for V4 pools
    const proxyAddress = CONTRACTS.gammaUniProxyV2[chainId] as Address

    // Calculate native value to send with transaction using isNative flag
    const isToken0Native = pool.token0?.isNative
    const isToken1Native = pool.token1?.isNative
    const nativeValue = isToken0Native ? amount0Wei : isToken1Native ? amount1Wei : 0n

    // Default maxSlippage of 50 (0.5%)
    const maxSlippage = 50n

    // Call the deposit function on the V2 proxy
    return await writeAndWatchContract({
      address: proxyAddress,
      abi: uniProxyV2Abi,
      functionName: 'deposit',
      args: [amount0Wei, amount1Wei, account, pool.address, maxSlippage],
      title: 'Add Liquidity',
      description: `Adding liquidity to ${pool.symbol}`,
      value: nativeValue, // Pass native token value if applicable
    })
  } catch (error) {
    console.error('Error adding liquidity to Gamma V4 pool:', error)
    throw error
  }
}

/**
 * Adds liquidity to a Gamma pool - routes to appropriate function based on pool type
 */
export const addLiquidityToGammaPool = async ({
  pool,
  amount0Wei,
  amount1Wei,
  account,
  chainId,
}: {
  pool: Pool
  amount0Wei: bigint
  amount1Wei: bigint
  account: Address
  chainId: number
}) => {
  try {
    // Check if this is a V4 pool and route to appropriate function
    const isV4Pool = pool.v4PoolId !== undefined

    if (isV4Pool) {
      return addLiquidityToGammaV4Pool({
        pool,
        amount0Wei,
        amount1Wei,
        account,
        chainId,
      })
    }
    return addLiquidityToGammaV3Pool({
      pool,
      amount0Wei,
      amount1Wei,
      account,
      chainId,
    })
  } catch (error) {
    console.error('Error adding liquidity to Gamma pool:', error)
    throw error
  }
}

/**
 * Removes liquidity from a Gamma V3 pool
 */
export const removeLiquidityFromGammaV3Pool = async ({
  pool,
  amountWei,
  account,
}: {
  pool: Pool
  amountWei: bigint
  account: Address
}) => {
  const receipt = await writeAndWatchContract({
    address: pool.address as Address,
    abi: gammaHypervisorAbi,
    functionName: 'withdraw',
    args: [amountWei, account, account, [0n, 0n, 0n, 0n]],
    title: 'Remove Liquidity',
    description: `Removing ${pool.symbol} liquidity`,
  })

  return receipt
}

/**
 * Removes liquidity from a Gamma V4 pool
 */
export const removeLiquidityFromGammaV4Pool = async ({
  pool,
  amountWei,
  account,
  chainId,
}: {
  pool: Pool
  amountWei: bigint
  account: Address
  chainId: number
}) => {
  try {
    // Use the actual proxy contract to get minimum amounts for withdrawal
    const proxyAddress = CONTRACTS.gammaUniProxyV2[chainId]

    // Default maxSlippage of 50 (0.5%)
    const maxSlippage = 50n

    // Get outMin values from the proxy's getOutMinForShares function
    const outMinResult = await readContract(wagmiConfig, {
      address: proxyAddress,
      abi: uniProxyV2Abi,
      functionName: 'getOutMinForShares',
      args: [pool.address, amountWei, maxSlippage], // Using standard 0.5% slippage (50)
    })

    // Use the values returned by the contract directly
    const outMin = outMinResult

    const receipt = await writeAndWatchContract({
      address: pool.address as Address,
      abi: gammaMultipositionManagerAbi,
      functionName: 'withdraw',
      args: [amountWei, account, outMin],
      title: 'Remove Liquidity',
      description: `Removing ${pool.symbol} liquidity`,
    })

    return receipt
  } catch (error) {
    console.error('Error removing liquidity from Gamma V4 pool:', error)
    throw error
  }
}

/**
 * Removes liquidity from a Gamma pool - routes to appropriate function based on pool type
 */
export const removeLiquidityFromGammaPool = async ({
  pool,
  amountWei,
  account,
  chainId,
}: {
  pool: Pool
  amountWei: bigint
  account: Address
  chainId: number
}) => {
  try {
    // Check if this is a V4 pool and route to appropriate function
    const isV4Pool = pool.v4PoolId !== undefined

    if (isV4Pool) {
      return removeLiquidityFromGammaV4Pool({
        pool,
        amountWei,
        account,
        chainId,
      })
    }
    return removeLiquidityFromGammaV3Pool({
      pool,
      amountWei,
      account,
    })
  } catch (error) {
    console.error('Error removing liquidity from Gamma pool:', error)
    throw error
  }
}
