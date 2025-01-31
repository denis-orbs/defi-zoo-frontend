import { readContract, simulateContract } from '@wagmi/core'
import BigNumber from 'bignumber.js'
import { Address } from 'viem'

import { CONTRACTS } from '@/config'
import { ichiVaultAbi, vaultDepositGaurdAbi } from '@/constant/abi/fusion'
import { isInvalidAmount } from '@/lib/utils'
import { Pool } from '@/state/pools/types'
import { writeAndWatchContract } from '@/state/transactions'
import { wagmiConfig } from '@/wallets/rainbowkit'

// TODO: On max we need to estimate gas so we can subtract it from the wrapped amount otherwise
// We dont have enouhg gas

/**
 * Adds liquidity to an ICHI vaults
 * Handles token wrapping, approvals, deposits
 * @param pool ICHI vault pool details
 * @param amountWei Amount to deposit in wei
 * @param amountToWrapWei Amount of native token to wrap in wei (optional)
 * @param slippage Maximum allowed slippage percentage
 * @param account User's address
 * @param chainId Current chain ID
 */
export const addLiquidityToIchiVault = async ({
  pool,
  amountWei,
  amountToWrapWei,
  slippage,
  account,
  chainId,
}: {
  pool: Pool
  amountWei: bigint
  amountToWrapWei?: bigint
  slippage: number
  account: Address
  chainId: number
}) => {
  const depositToken = pool.allowed0 ? pool.token0 : pool.token1

  // Check deposit limits
  const maxRes = await readContract(wagmiConfig, {
    address: pool.address as Address,
    abi: ichiVaultAbi,
    functionName: pool.allowed0 ? 'deposit0Max' : 'deposit1Max',
    args: [],
  })

  if (amountWei > maxRes) {
    throw new Error(`Maximum deposit amount of ${depositToken.symbol} exceeded`)
  }

  // Handle native token wrapping if needed
  if (amountToWrapWei) {
    await writeAndWatchContract({
      address: CONTRACTS.wrappedNative[chainId],
      abi: [
        {
          constant: false,
          inputs: [],
          name: 'deposit',
          outputs: [],
          payable: true,
          stateMutability: 'payable',
          type: 'function',
        },
      ],
      functionName: 'deposit',
      args: [],
      value: amountToWrapWei,
      title: 'Wrap Native Token',
      description: `Wrapping ${depositToken.symbol}`,
    } as any)
  }

  // Get expected LP amount through simulation
  const { result: simulatedLpAmount } = await simulateContract(wagmiConfig, {
    address: CONTRACTS.vaultDepositGuard[chainId],
    abi: vaultDepositGaurdAbi,
    functionName: 'forwardDepositToICHIVault',
    args: [
      pool.address as Address,
      CONTRACTS.vaultDeployer[chainId],
      depositToken.address as Address,
      amountWei,
      BigInt(0),
      account,
    ],
  })

  // Calculate minimum LP amount with slippage
  const minLpAmount = new BigNumber(simulatedLpAmount.toString())
    .times(Math.floor((100 - slippage) * 1000))
    .div(100000)
    .dp(0)
    .toString(10)

  if (isInvalidAmount(minLpAmount)) {
    throw new Error('Deposit amount not allowed')
  }

  // Execute deposit
  const depositReceipt = await writeAndWatchContract({
    address: CONTRACTS.vaultDepositGuard[chainId],
    abi: vaultDepositGaurdAbi,
    functionName: 'forwardDepositToICHIVault',
    args: [
      pool.address as Address,
      CONTRACTS.vaultDeployer[chainId],
      depositToken.address as Address,
      amountWei,
      BigInt(minLpAmount),
      account,
    ],
    title: 'Deposit to ICHI Vault',
    description: `Depositing ${depositToken.symbol}`,
  })

  return depositReceipt
}

/**
 * Removes liquidity from an ICHI vault
 * @param pool ICHI vault pool details
 * @param amountWei Amount to remove in wei
 * @param account User's address
 */

export const removeLiquidityFromIchiVault = async ({
  pool,
  amountWei,
  account,
}: {
  pool: Pool
  amountWei: bigint
  account: Address
}) => {
  const receipt = await writeAndWatchContract({
    address: pool.address,
    abi: ichiVaultAbi,
    functionName: 'withdraw',
    args: [amountWei, account],
    title: 'Remove Liquidity',
    description: `Removing ${pool.symbol} liquidity`,
  })

  return receipt
}
