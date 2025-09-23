'use client'

import { BigNumber } from 'bignumber.js'
import React, { useMemo } from 'react'
import { useChainId } from 'wagmi'

import { PrimaryButton } from '@/components/buttons/Button'
import { collectExtraRewardTokens, formatAmount } from '@/lib/utils'
import { useUserIntegralPositions } from '@/state/algebra/hooks'
import { useCollectIntegralFees } from '@/state/integral/positions/hooks'
import { useClaimFees } from '@/state/pairs/hooks'
import { useClaimGaugeRewards, usePools } from '@/state/pools/hooks'
import { useClaimRewardMerkl, useGetAllRewardsMerkl } from '@/state/rewards/hooks'
import { startTransactionGroup } from '@/state/transactions/groups'

export default function ClaimAllMerklReward() {
  const { data: pools } = usePools()
  const userPools = useMemo(() => pools.filter(item => item?.account?.totalLp?.gt(0) ?? false), [pools])
  const chainId = useChainId()
  const { data: merklRewards } = useGetAllRewardsMerkl()
  const { data: integralPositions } = useUserIntegralPositions()

  const { mutate: claimAllMerklRewards, isPending } = useClaimRewardMerkl()
  const { mutate: onClaimFees, isPending: feesPending } = useClaimFees()
  const { mutate: onGaugeHarvest, isPending: gaugePending } = useClaimGaugeRewards()
  const { mutate: onCollectIntegralFees, isPending: integralPending } = useCollectIntegralFees()
  const totalIntegralFeesInUsd = useMemo(
    () =>
      integralPositions?.reduce(
        (acc, position) => acc + (Number(position.collectedFeesUSDToken0) + Number(position.collectedFeesUSDToken1)),
        0,
      ),
    [integralPositions],
  )
  const totalFeesInUsd = useMemo(
    () =>
      userPools.reduce(
        (acc, pool) =>
          acc
            .plus(pool.account?.token0claimable?.times(pool.token0.price) || 0)
            .plus(pool.account?.token1claimable?.times(pool.token1.price) || 0),
        new BigNumber(0),
      ),
    [userPools],
  )
  const totalEarnedUsd = useMemo(
    () => userPools.reduce((acc, pool) => acc.plus(pool.account?.earnedUsd || 0), new BigNumber(0)),
    [userPools],
  )
  const totalUsdValue = merklRewards?.totalUsd || 0

  const handleClaimAll = async () => {
    const claimSteps = []
    const claimOperations = []

    if (totalUsdValue > 0) {
      claimSteps.push({
        title: 'Claim Reward Merkl',
        description: 'Claiming reward Merkl',
      })
      claimOperations.push(() => claimAllMerklRewards({ userRewards: merklRewards?.chainRewards }))
    }

    for (const pool of userPools) {
      if (pool.account?.token0claimable?.gt(0) || pool.account?.token1claimable?.gt(0)) {
        claimSteps.push({
          title: 'Claim Fees',
          description: `Claiming fees for ${pool.symbol}`,
        })
        claimOperations.push(() => onClaimFees({ pair: pool as any }))
      }
      if (pool.account?.earnedUsd?.gt(0)) {
        claimSteps.push({
          title: 'Claim Gauge Rewards',
          description: `Claiming gauge rewards for ${pool.symbol}`,
        })
        const extraRewardTokens = collectExtraRewardTokens([pool])[pool.gauge.address]
        claimOperations.push(() =>
          onGaugeHarvest({
            gaugeAddress: pool.gauge.address,
            tokens: extraRewardTokens,
            amountUSD: formatAmount(pool.account?.earnedUsd || 0),
            amount: formatAmount(pool.account?.gaugeEarned || 0),
          }),
        )
      }
    }

    for (const position of integralPositions) {
      if (+position.collectedFeesUSDToken0 > 0 || +position.collectedFeesUSDToken1 > 0) {
        claimSteps.push({
          title: 'Collect Fees',
          description: `Collect fees for position ${position.tokenId}`,
        })
        claimOperations.push(() =>
          onCollectIntegralFees({
            poolId: position.pool,
            tokenId: position.tokenId,
            recipient: position.owner,
            chainId,
            amount0: position.collectedFeesToken0,
            amount1: position.collectedFeesToken1,
            amountUSD: position.collectedFeesUSDToken0 + position.collectedFeesUSDToken1,
          }),
        )
      }
    }
    console.log('claimOperations', claimOperations)
    if (claimOperations.length > 0) {
      startTransactionGroup({
        title: 'Claim All Rewards',
        description: 'Claiming all rewards for merkl rewards and fees rewards',
        steps: claimSteps,
      })

      for (const operation of claimOperations) {
        await operation()
      }
    }
  }
  const isLoading = isPending || feesPending || gaugePending || integralPending
  const totalUsd = totalUsdValue + totalFeesInUsd.toNumber() + totalEarnedUsd.toNumber() + totalIntegralFeesInUsd

  return (
    <div className='flex items-center'>
      <PrimaryButton onClick={() => handleClaimAll()} disabled={isLoading || totalUsd === 0} isLoading={isLoading}>
        {isPending ? 'Claiming...' : `Claim All ($${formatAmount(totalUsd)})`}
      </PrimaryButton>
    </div>
  )
}
