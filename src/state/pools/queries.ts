/* eslint-disable import/no-cycle */
import { readContracts } from '@wagmi/core'
import BigNumber from 'bignumber.js'
import { Address, formatUnits } from 'viem'

import { CONTRACTS, FeatureFlag, isFeatureEnabled, serviceUrls } from '@/config'
import { gaugeAbi, pairAPIAbi } from '@/constant/abi'
import { poolSanityCheck } from '@/lib/sanityCheck'
import { formatAmount } from '@/lib/utils'
import { wagmiConfig } from '@/lib/wagmi'
import { Asset } from '@/state/assets'
import { IntegralPoolListItem } from '@/state/integral/types'
import { MerklRewards } from '@/state/merkl/types'

import { PairInfo, Pool } from './types'

/**
 * Fetches the initial list of pools from the backend API.
 * This is the primary and fastest source of pool data.
 *
 * @param {Object} params - The parameters for fetching pools
 * @param {number} params.chainId - The blockchain network ID
 * @param {Asset[]} params.assets - The assets to enrich pool data with
 * @param {string} [params.query] - Optional query parameters to append to the URL
 * @returns {Promise<Pool[]>} A promise that resolves to an array of pools
 * @throws {Error} If the network request fails
 */
export async function fetchPools({
  chainId,
  assets,
  query,
}: {
  chainId: number
  assets: Asset[]
  query?: string
}): Promise<Pool[]> {
  const url = `${serviceUrls[chainId].backend}/tracking/pools${query ? `?${query}` : ''}`
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error('Failed to fetch pools, Network response was not ok')
  }
  const pools = await response.json()

  const combinedPools = pools?.map(pool => {
    const token0 = assets.find(asset => asset.address.toLowerCase() === pool.token0.address.toLowerCase())
    const token1 = assets.find(asset => asset.address.toLowerCase() === pool.token1.address.toLowerCase())

    return {
      ...pool,
      token0: { ...token0, ...pool.token0 },
      token1: { ...token1, ...pool.token1 },
    }
  })

  return combinedPools
}

/**
 * Verifies the base pools against trusted sources (strategies and gauges).
 * This is a secondary verification step that runs in the background.
 *
 * @param {Object} params - The parameters for pool verification
 * @param {number} params.chainId - The blockchain network ID
 * @param {Pool[]} params.basePools - The initial pools to verify
 * @returns {Promise<Pool[]>} A promise that resolves to the verified pools
 */
export async function fetchVerifiedPools({
  chainId,
  basePools,
}: {
  chainId: number
  basePools: Pool[]
}): Promise<{ pools: Pool[]; hasChanges: boolean }> {
  try {
    // Early return if no pools or chainId mismatch
    if (!basePools.length || basePools?.some(pool => pool.chainId !== chainId)) {
      console.warn('Chain ID mismatch or no pools, skipping verification')
      return { pools: basePools, hasChanges: false }
    }

    const gaugesAreActive = isFeatureEnabled(chainId, FeatureFlag.Pools)

    // Fetch both trusted sources
    const [strategiesResponse, gaugesResponse] = await Promise.all([
      fetch(`${serviceUrls[chainId].listRepo}/strategies/${chainId}.json`),
      gaugesAreActive
        ? fetch(`${serviceUrls[chainId].listRepo}/gauges/${chainId}.json`)
        : Promise.resolve({ ok: true, json: () => Promise.resolve([]) }),
    ])

    if (!strategiesResponse.ok || !gaugesResponse.ok) {
      console.warn('Failed to fetch trusted pools lists for verification.')
      return { pools: basePools, hasChanges: false }
    }

    // Parse both responses
    const [strategies, gauges] = await Promise.all([strategiesResponse.json(), gaugesResponse.json()])

    // Verify pools against both trusted sources
    const verifiedPools = poolSanityCheck(basePools, strategies, gauges)

    return { pools: verifiedPools, hasChanges: verifiedPools.length !== basePools.length }
  } catch (error) {
    console.error('Error during pool verification:', error)
    return { pools: basePools, hasChanges: false }
  }
}

export async function fetchUserPoolData({
  chainId,
  address,
  pools,
  assets,
  userPoints,
}: {
  chainId: number
  address: string
  pools: Pool[]
  assets: Asset[]
  userPoints?: {
    breakdownByCampaign?: {
      liquidity?: {
        byGauge?: Record<string, { pointsPoolShareEffective?: string; pointsPoolShare?: string }>
      }
    }
  }
}) {
  const contractCalls = [
    // Pair API calls
    ...pools.map(pool => ({
      address: CONTRACTS.pairAPI[chainId] as Address,
      abi: pairAPIAbi,
      functionName: 'getPair',
      args: [pool.address, address],
    })),
    // Extra rewards calls
    ...pools.flatMap(
      pool =>
        pool.extraRewards?.map(reward => ({
          address: pool.gauge.address as Address,
          abi: gaugeAbi,
          functionName: 'earned',
          args: [address as Address, reward.tokenAddress as Address],
        })) ?? [],
    ),
  ]

  // @ts-ignore
  const results = await readContracts(wagmiConfig, {
    contracts: contractCalls,
  })

  const pairInfos = results.slice(0, pools.length)
  const extraRewardsResults = results.slice(pools.length)

  // Find protocol token price from assets
  const projectTokenAsset = assets.find(
    asset => asset.address.toLowerCase() === CONTRACTS.protocolToken[chainId].toLowerCase(),
  )

  let extraRewardsIndex = 0
  return pools.map((pool, i) => {
    const pairInfo = pairInfos[i]

    if (pairInfo.status === 'failure' || !pairInfo.result) {
      return pool
    }

    const userInfo = pairInfo.result as unknown as PairInfo

    // Get extra rewards for this pool and enrich with asset data
    const poolExtraRewards =
      pool.extraRewards?.map(reward => {
        const result = extraRewardsResults[extraRewardsIndex++]
        const matchingAsset = assets.find(asset => asset.address.toLowerCase() === reward.tokenAddress.toLowerCase())
        const resultValue = result.status === 'success' && result.result ? result.result : 0n
        const amount = new BigNumber(resultValue.toString())
        const formattedAmount = formatUnits(BigInt(amount.toString()), matchingAsset?.decimals || 18)
        const amountInUsd = amount
          .div(new BigNumber(10).pow(matchingAsset?.decimals || 18))
          .times(matchingAsset?.price || 0)

        return {
          amount,
          formattedAmount,
          symbol: matchingAsset?.symbol || reward.symbol,
          amountInUsd,
          address: reward?.tokenAddress as Address,
          logoURI: matchingAsset?.logoURI || reward.logoURI,
        }
      }) ?? []

    // Get user's points earned for this pool
    let pointsEarned = new BigNumber(0)
    const gaugeAddress = pool.gauge.address.toLowerCase()
    const liquidityBreakdown = userPoints?.breakdownByCampaign?.liquidity?.byGauge?.[gaugeAddress]

    if (liquidityBreakdown?.pointsPoolShareEffective) {
      const pointsValue = liquidityBreakdown.pointsPoolShareEffective

      pointsEarned = new BigNumber(pointsValue || 0)
    }

    const lpBalance = new BigNumber(userInfo.account_lp_balance.toString())
    const gaugeBalance = new BigNumber(userInfo.account_gauge_balance.toString())
    const totalLp = lpBalance.plus(gaugeBalance)
    const lpPrice = new BigNumber(pool.lpPrice || 0)

    // Calculate total earned including extra rewards
    const extraRewardsUsd = poolExtraRewards.reduce((sum, reward) => sum.plus(reward.amountInUsd), new BigNumber(0))
    const baseEarnedUsd = new BigNumber(userInfo.account_gauge_earned.toString())
      .div(new BigNumber(10).pow(18))
      .times(projectTokenAsset?.price || 0)
    const totalEarnedUsd = baseEarnedUsd.plus(extraRewardsUsd)

    // Add points earned as an extra reward if available
    const pointsReward = pointsEarned.gt(0)
      ? {
          amount: pointsEarned,
          formattedAmount: formatAmount(pointsEarned.toString()),
          symbol: 'Points',
        }
      : undefined

    return {
      ...pool,
      account: {
        lpBalance: lpBalance.div(new BigNumber(10).pow(18)),
        gaugeBalance: gaugeBalance.div(new BigNumber(10).pow(18)),
        gaugeEarned: new BigNumber(userInfo.account_gauge_earned.toString()).div(new BigNumber(10).pow(18)),
        totalLp: totalLp.div(new BigNumber(10).pow(18)),
        token0claimable: new BigNumber(userInfo.claimable0.toString()).div(new BigNumber(10).pow(pool.token0.decimals)),
        token1claimable: new BigNumber(userInfo.claimable1.toString()).div(new BigNumber(10).pow(pool.token1.decimals)),
        staked0: pool.totalSupply
          ? gaugeBalance.div(new BigNumber(10).pow(18)).times(pool.token0.reserve).div(pool.totalSupply)
          : new BigNumber(0),
        staked1: pool.totalSupply
          ? gaugeBalance.div(new BigNumber(10).pow(18)).times(pool.token1.reserve).div(pool.totalSupply)
          : new BigNumber(0),
        stakedUsd: gaugeBalance.times(lpPrice).div(new BigNumber(10).pow(18)),
        earnedUsd: totalEarnedUsd,
        total0: pool.totalSupply
          ? totalLp.div(new BigNumber(10).pow(18)).times(pool.token0.reserve).div(pool.totalSupply)
          : new BigNumber(0),
        total1: pool.totalSupply
          ? totalLp.div(new BigNumber(10).pow(18)).times(pool.token1.reserve).div(pool.totalSupply)
          : new BigNumber(0),
        totalUsd: totalLp.times(lpPrice).div(new BigNumber(10).pow(18)),
        extraRewards: poolExtraRewards,
        pointsReward,
      },
    }
  })
}

export async function fetchUserIntegralPoolData({
  integralPools,
  basePools,
}: {
  integralPools: IntegralPoolListItem[]
  basePools: Pool[]
}) {
  const mergedPools = basePools.map(pool => {
    const integralData = integralPools?.find(ip => ip.id.toLowerCase() === pool.address.toLowerCase())

    if (!integralData || !integralData.positions?.length) {
      return {
        ...pool,
        positions: pool.positions ?? (pool.account ? [{ ...pool.account }] : []),
      }
    }

    const positions = integralData.positions.map(position => {
      const lpBalance = new BigNumber(position.liquidity || 0)
      const totalLp = lpBalance

      return {
        lpBalance,
        gaugeBalance: new BigNumber(0),
        gaugeEarned: new BigNumber(0),
        totalLp,
        token0claimable: new BigNumber(position.collectedFeesToken0?.toString() || 0).div(
          new BigNumber(10).pow(pool.token0.decimals),
        ),
        token1claimable: new BigNumber(position.collectedFeesToken1?.toString() || 0).div(
          new BigNumber(10).pow(pool.token1.decimals),
        ),
        staked0: new BigNumber(position.depositedToken0 || 0),
        staked1: new BigNumber(position.depositedToken1 || 0),
        stakedUsd: new BigNumber(position.depositedToken0 || 0)
          .times(pool.token0.price)
          .plus(new BigNumber(position.depositedToken1 || 0).times(pool.token1.price)),
        earnedUsd: new BigNumber(position.collectedFeesUSDToken0 || 0).plus(
          new BigNumber(position.collectedFeesUSDToken1 || 0),
        ),
        total0: new BigNumber(position.depositedToken0 || 0),
        total1: new BigNumber(position.depositedToken1 || 0),
        totalUsd: new BigNumber(position.depositedToken0 || 0)
          .times(pool.token0.price)
          .plus(new BigNumber(position.depositedToken1 || 0).times(pool.token1.price)),
        extraRewards: [],
        tokenId: position.tokenId,
      }
    })

    return {
      ...pool,
      apr: integralData.avgApr,
      lowApr: integralData.avgApr,
      highApr: integralData.poolMaxApr,
      positions,
    }
  })
  return mergedPools
}

export async function enrichPoolsWithGaugeData(
  pools: Pool[],
  assets: Asset[],
  merklUserRewards?: MerklRewards,
): Promise<Pool[]> {
  const totalWeight = pools.reduce((sum, pool) => {
    const weight = new BigNumber(pool.gauge?.weight || 0)
    return sum.plus(weight)
  }, new BigNumber(0))

  return pools.map(pool => {
    const { gauge, token0, token1, totalSupply } = pool
    const token0Reserve = new BigNumber(token0.reserve)
    const token1Reserve = new BigNumber(token1.reserve)

    // Calculate gauge TVL
    const lpPrice = pool.lpPrice || 0
    const gaugeTvl = new BigNumber(lpPrice).times(gauge.totalSupply || 0)

    // Calculate weight percent
    const weightPercent = totalWeight.isZero() ? 0 : new BigNumber(gauge.weight).div(totalWeight).times(100).toNumber()

    // Calculate bribe USD value and enrich bribes with token info
    let bribeUsd = new BigNumber(0)
    let enrichedBribes = gauge.bribes
    if (gauge.bribes) {
      // Enrich and calculate bribe rewards value
      if (gauge.bribes.bribe) {
        enrichedBribes = {
          ...gauge.bribes,
          bribe: gauge.bribes.bribe.map(bribeToken => {
            const matchingAsset = assets.find(a => a.address.toLowerCase() === bribeToken.address.toLowerCase())
            if (matchingAsset?.price) {
              bribeUsd = bribeUsd.plus(new BigNumber(bribeToken.amount).times(matchingAsset.price))
            }
            return {
              ...bribeToken,
              symbol: matchingAsset?.symbol || bribeToken.symbol,
              logoURI: matchingAsset?.logoURI || '',
            }
          }),
        }
      }

      // Enrich and calculate fee rewards value
      if (gauge.bribes.fee) {
        enrichedBribes = {
          ...enrichedBribes,
          fee: gauge.bribes.fee.map(feeToken => {
            const matchingAsset = assets.find(a => a.address.toLowerCase() === feeToken.address.toLowerCase())
            if (matchingAsset?.price) {
              bribeUsd = bribeUsd.plus(new BigNumber(feeToken.amount).times(matchingAsset.price))
            }
            return {
              ...feeToken,
              symbol: matchingAsset?.symbol || feeToken.symbol,
              logoURI: matchingAsset?.logoURI || '',
            }
          }),
        }
      }
    }

    // Calculate per 1000 votes reward rate
    const weight = new BigNumber(gauge.weight)
    const perRewards = bribeUsd.div(weight.plus(1000)).times(1000)

    // Enrich extra rewards with token info
    const enrichedExtraRewards = pool.extraRewards?.map(reward => {
      const campaignId = reward.campaignId?.toLowerCase()
      const matchingAsset = assets.find(a => a.address.toLowerCase() === reward.tokenAddress.toLowerCase())

      const merklReward = merklUserRewards?.filteredResults?.find(r => {
        const campaignMatch = r.campaignId?.toLowerCase() === campaignId

        const identifierMatch = r.identifiers.some(
          id => id.toLowerCase() === campaignId || id.toLowerCase().includes(campaignId),
        )

        return campaignMatch || identifierMatch
      })

      let amount = 0
      if (merklReward) {
        amount = new BigNumber(merklReward.amount)
          .div(new BigNumber(10).pow(matchingAsset?.decimals || merklReward.token.decimals || 18))
          .toNumber()
      }

      const price = reward.rewardPrice || merklReward?.token.price || matchingAsset?.price || 0

      const amountUsd = new BigNumber(amount).times(price).toNumber()

      return {
        ...reward,
        symbol: matchingAsset?.symbol || merklReward?.token.symbol || '',
        logoURI: matchingAsset?.logoURI || '',
        amount,
        amountUsd,
      }
    })

    const maxMultiplier = pool.points?.reduce((max, point) => Math.max(max, point.multiplier), 0) || 0

    return {
      ...pool,
      gauge: {
        ...gauge,
        tvl: gaugeTvl,
        weightPercent,
        bribeUsd,
        perRewards,
        weight: new BigNumber(gauge.weight),
        pooled0: totalSupply ? token0Reserve.times(gauge.totalSupply || 0).div(totalSupply) : new BigNumber(0),
        pooled1: totalSupply ? token1Reserve.times(gauge.totalSupply || 0).div(totalSupply) : new BigNumber(0),
        bribes: enrichedBribes,
      },
      extraRewards: enrichedExtraRewards,
      maxMultiplier,
    }
  })
}
