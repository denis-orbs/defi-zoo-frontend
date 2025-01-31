import { readContract } from '@wagmi/core'
import { Address } from 'viem'

import { CONTRACTS } from '@/config'
import { gammaClearingAbi, gammaHypervisorAbi, gammaUniProxyAbi } from '@/constant/abi/fusion'
import { successToast } from '@/lib/notify'
import { fromWei } from '@/lib/utils'
import { Pool } from '@/state/pools/types'
import { writeAndWatchContract } from '@/state/transactions'
import { wagmiConfig } from '@/wallets/rainbowkit'

/**
 * Adds liquidity to a Gamma pool with deposit limit handling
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
  // Get clearing contract address
  const clearingAddress = await readContract(wagmiConfig, {
    address: CONTRACTS.gammaUniProxy[chainId] as Address,
    abi: gammaUniProxyAbi,
    functionName: 'clearance',
  })

  // Check deposit limits
  const positions = await readContract(wagmiConfig, {
    address: clearingAddress,
    abi: gammaClearingAbi,
    functionName: 'positions',
    args: [pool.address],
  })

  const deposit0Max = positions[8] // deposit0Max from positions
  const deposit1Max = positions[9] // deposit1Max from positions

  console.log('Gamma Deposit Limits:', {
    pool: pool.symbol,
    attempting: {
      token0: {
        symbol: pool.token0.symbol,
        amount: amount0Wei.toString(),
        humanReadable: fromWei(amount0Wei, pool.token0.decimals).toString(),
      },
      token1: {
        symbol: pool.token1.symbol,
        amount: amount1Wei.toString(),
        humanReadable: fromWei(amount1Wei, pool.token1.decimals).toString(),
      },
    },
    limits: {
      token0: {
        symbol: pool.token0.symbol,
        max: deposit0Max.toString(),
        humanReadable: fromWei(deposit0Max, pool.token0.decimals).toString(),
      },
      token1: {
        symbol: pool.token1.symbol,
        max: deposit1Max.toString(),
        humanReadable: fromWei(deposit1Max, pool.token1.decimals).toString(),
      },
    },
  })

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
  // Single deposit
  return await writeAndWatchContract({
    address: CONTRACTS.gammaUniProxy[chainId] as Address,
    abi: gammaUniProxyAbi,
    functionName: 'deposit',
    args: [amount0Wei, amount1Wei, account, pool.address, [0n, 0n, 0n, 0n]],
    title: 'Add Liquidity',
    description: `Adding liquidity to ${pool.symbol}`,
  })
}

/**
 * Removes liquidity from a Gamma pool
 */
export const removeLiquidityFromGammaPool = async ({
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
