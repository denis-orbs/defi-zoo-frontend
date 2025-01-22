import { readContracts } from '@wagmi/core'
import { BigNumber } from 'bignumber.js'

import { PAIR_TYPES } from '@/constant'
import { gaugeSimpleAbi, ichiVaultAbi } from '@/constant/abi/fusion'
import { ICHI_VAULTS } from '@/constant/ichiVaults'
import { fromWei, ZERO_VALUE } from '@/lib/utils'
import { Asset } from '@/state/assets'
import { wagmiConfig } from '@/wallets/rainbowkit'

import { BaseVault, UserVaultData, Vault } from './types'

// TODO: Decide if we need this it looks like we dont use it on V1
export async function fetchVaults({ chainId }: { chainId: number }): Promise<BaseVault[]> {
  const vaults = ICHI_VAULTS[chainId]

  if (!vaults?.length) {
    return []
  }

  const calls = [
    // Total Supply calls
    ...vaults.map(vault => ({
      address: vault.address as `0x${string}`,
      abi: ichiVaultAbi,
      functionName: 'totalSupply',
      args: [],
    })),
    // Total Amounts calls
    ...vaults.map(vault => ({
      address: vault.address,
      abi: ichiVaultAbi,
      functionName: 'getTotalAmounts',
      args: [],
    })),
    // Gauge Reward calls
    ...vaults.map(vault => ({
      address: vault.gaugeAddress,
      abi: gaugeSimpleAbi,
      functionName: 'rewardRate',
      args: [vault.rewardAddress],
    })),
    ...vaults.map(vault => ({
      address: vault.gaugeAddress,
      abi: gaugeSimpleAbi,
      functionName: 'rewardRate',
      args: [vault.token0Address],
    })),
    ...vaults.map(vault => ({
      address: vault.gaugeAddress,
      abi: gaugeSimpleAbi,
      functionName: 'rewardRate',
      args: [vault.token1Address],
    })),
    // Gauge Supply calls
    ...vaults.map(vault => ({
      address: vault.address,
      abi: ichiVaultAbi,
      functionName: 'balanceOf',
      args: [vault.gaugeAddress],
    })),
  ]

  // @ts-ignore - Ignore type checking for the contract calls
  const results = await readContracts(wagmiConfig, {
    contracts: calls,
    allowFailure: true,
    batchSize: 256,
  })

  const vaultCount = vaults.length
  const processedVaults = vaults.map((vault, i) => {
    const totalSupply = results[i]?.result
    const totalAmounts = results[i + vaultCount]?.result
    const rewardRate2 = results[i + vaultCount * 2]?.result
    const rewardRate0 = results[i + vaultCount * 3]?.result
    const rewardRate1 = results[i + vaultCount * 4]?.result
    const gaugeSupply = results[i + vaultCount * 5]?.result

    return {
      ...vault,
      totalSupply: fromWei(totalSupply?.toString() ?? '0'),
      reserve0: new BigNumber(totalAmounts?.[0]?.toString() ?? '0'),
      reserve1: new BigNumber(totalAmounts?.[1]?.toString() ?? '0'),
      rewardRate2: new BigNumber(rewardRate2?.toString() ?? '0'),
      rewardRate0: new BigNumber(rewardRate0?.toString() ?? '0'),
      rewardRate1: new BigNumber(rewardRate1?.toString() ?? '0'),
      gaugeSupply: fromWei(gaugeSupply?.toString() ?? '0'),
    }
  })

  return processedVaults
}

export async function fetchUserVaultData({
  chainId,
  address,
}: {
  chainId: number
  address: string
}): Promise<UserVaultData[]> {
  const vaults = ICHI_VAULTS[chainId]

  const calls = [
    // Wallet Balance calls
    ...vaults.map(vault => ({
      address: vault.address,
      abi: ichiVaultAbi,
      functionName: 'balanceOf',
      args: [address],
    })),
    // Gauge Balance calls
    ...vaults.map(vault => ({
      address: vault.gaugeAddress,
      abi: gaugeSimpleAbi,
      functionName: 'balanceOf',
      args: [address],
    })),
    // Earned Rewards calls
    ...vaults.map(vault => ({
      address: vault.gaugeAddress,
      abi: gaugeSimpleAbi,
      functionName: 'earned',
      args: [address, vault.token0Address],
    })),
    ...vaults.map(vault => ({
      address: vault.gaugeAddress,
      abi: gaugeSimpleAbi,
      functionName: 'earned',
      args: [address, vault.token1Address],
    })),
    ...vaults.map(vault => ({
      address: vault.gaugeAddress,
      abi: gaugeSimpleAbi,
      functionName: 'earned',
      args: [address, vault.rewardAddress],
    })),
  ]

  // @ts-ignore - Ignore type checking for the contract calls
  const results = await readContracts(wagmiConfig, {
    contracts: calls,
    allowFailure: true,
    batchSize: 256,
  })

  const vaultCount = vaults.length
  return vaults.map((vault, i) => {
    const walletBalance = results[i]?.result
    const gaugeBalance = results[i + vaultCount]?.result
    const earned0 = results[i + vaultCount * 2]?.result
    const earned1 = results[i + vaultCount * 3]?.result
    const earned2 = results[i + vaultCount * 4]?.result

    const walletBN = fromWei(walletBalance?.toString() ?? '0')
    const gaugeBN = fromWei(gaugeBalance?.toString() ?? '0')

    return {
      address: vault.address,
      walletBalance: walletBN,
      gaugeBalance: gaugeBN,
      totalLp: walletBN.plus(gaugeBN),
      earned0: new BigNumber(earned0?.toString() ?? '0'),
      earned1: new BigNumber(earned1?.toString() ?? '0'),
      earned2: new BigNumber(earned2?.toString() ?? '0'),
    }
  })
}

export function buildVaults({
  vaults,
  userVaults,
  assets,
}: {
  vaults: BaseVault[]
  userVaults?: UserVaultData[]
  assets: Asset[]
}): Vault[] {
  return vaults
    .map(vault => {
      const asset0 = assets.find(asset => asset.address.toLowerCase() === vault.token0Address.toLowerCase())
      const asset1 = assets.find(asset => asset.address.toLowerCase() === vault.token1Address.toLowerCase())
      const asset2 = assets.find(asset => asset.address.toLowerCase() === vault.rewardAddress.toLowerCase())

      if (!asset0 || !asset1 || !asset2) return null

      const reserve0 = fromWei(vault.reserve0, asset0.decimals)
      const reserve1 = fromWei(vault.reserve1, asset1.decimals)
      const tvl = reserve0.times(asset0.price).plus(reserve1.times(asset1.price))
      const lpPrice = vault.totalSupply.isZero() ? ZERO_VALUE : tvl.div(vault.totalSupply)
      const gaugeTvl = vault.gaugeSupply.times(lpPrice)

      // Calculate APRs
      const reward0PerYearInUsd = fromWei(vault.rewardRate0, asset0.decimals)
        .times(asset0.price)
        .times(86400 * 365)
      const reward1PerYearInUsd = fromWei(vault.rewardRate1, asset1.decimals)
        .times(asset1.price)
        .times(86400 * 365)
      const reward2PerYearInUsd = fromWei(vault.rewardRate2, asset2.decimals)
        .times(asset2.price)
        .times(86400 * 365)

      const isTwoRewards = [asset0.address.toLowerCase(), asset1.address.toLowerCase()].includes(
        asset2.address.toLowerCase(),
      )

      const totalRewards = reward0PerYearInUsd
        .plus(reward1PerYearInUsd)
        .plus(isTwoRewards ? ZERO_VALUE : reward2PerYearInUsd)

      const apr = gaugeTvl.isZero() ? ZERO_VALUE : totalRewards.div(gaugeTvl).times(100)
      const firstApr = gaugeTvl.isZero() ? ZERO_VALUE : reward0PerYearInUsd.div(gaugeTvl).times(100)
      const secondApr = gaugeTvl.isZero() ? ZERO_VALUE : reward1PerYearInUsd.div(gaugeTvl).times(100)
      const thirdApr = gaugeTvl.isZero() || isTwoRewards ? ZERO_VALUE : reward2PerYearInUsd.div(gaugeTvl).times(100)

      const apr_list = [
        {
          symbol: asset0.symbol,
          apr: firstApr,
        },
        {
          symbol: asset1.symbol,
          apr: secondApr,
        },
      ]

      if (!isTwoRewards) {
        apr_list.push({
          symbol: asset2.symbol,
          apr: thirdApr,
        })
      }

      const userInfo = userVaults?.find(item => item.address.toLowerCase() === vault.address.toLowerCase())

      return {
        ...vault,
        type: PAIR_TYPES.LSD,
        title: 'ICHI',
        lpPrice,
        token0: {
          ...asset0,
          reserve: reserve0,
          allowed: vault.allowed0,
        },
        token1: {
          ...asset1,
          reserve: reserve1,
          allowed: vault.allowed1,
        },
        reward: asset2,
        allowed: vault.allowed0 ? asset0 : asset1,
        gauge: {
          address: vault.gaugeAddress,
          tvl: gaugeTvl,
          apr: apr.toNumber(),
          apr_list,
          pooled0: vault.totalSupply.isZero() ? ZERO_VALUE : reserve0.times(vault.gaugeSupply).div(vault.totalSupply),
          pooled1: vault.totalSupply.isZero() ? ZERO_VALUE : reserve1.times(vault.gaugeSupply).div(vault.totalSupply),
        },
        account: userInfo,
      }
    })
    .filter(Boolean) as Vault[]
}
