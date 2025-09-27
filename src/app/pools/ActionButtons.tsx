'use client'

import { BigNumber } from 'bignumber.js'
import React, { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Address } from 'viem'
import { useChainId } from 'wagmi'

import ManageLiquidityModalV2 from '@/components/addLiquidity/manageLiquidityModal'
import { EmphasisButton, PrimaryButton } from '@/components/buttons/Button'
import { FeatureFlag, isFeatureEnabled } from '@/config/featureFlag'
import { collectExtraRewardTokens, formatAmount, ZERO_VALUE } from '@/lib/utils'
import ManageIntegralPositionModal from '@/modules/Position/ManageIntegralPositionModal'
import ManagePositionModal from '@/modules/Position/ManagePositionModal'
import { useFormattedIntegralPositions } from '@/state/integral/positions/hooks'
import { useClaimFees } from '@/state/pairs/hooks'
import { usePools } from '@/state/pools'
import { useClaimAllGaugeRewards, useClaimGaugeRewards } from '@/state/pools/hooks'
import { Manager, Pool, PoolVariant } from '@/state/pools/types'
import { useClaimRewardMerkl, useGetAllRewardsMerkl } from '@/state/rewards/hooks'
import { startTransactionGroup } from '@/state/transactions/groups'

import AddLiquidityModal from './addLiquidityModal'
import ManageLiquidityModal from './ManageLiquidityModal'

// Pool action button - used in main pools list
export function AddLiquidityButton({ pair }) {
  const [isManageOpen, setIsManageOpen] = useState(false)
  const chainId = useChainId()
  const { t } = useTranslation()

  return (
    <>
      <EmphasisButton className='w-full lg:w-fit' onClick={() => setIsManageOpen(true)}>
        {t('Add')}
      </EmphasisButton>

      {isManageOpen &&
        (isFeatureEnabled(chainId, FeatureFlag.V2ManageLiquidity) ? (
          <ManageLiquidityModalV2 isOpen={isManageOpen} onClose={() => setIsManageOpen(false)} pair={pair} />
        ) : (
          <ManageLiquidityModal
            popup={isManageOpen}
            setPopup={setIsManageOpen}
            setSelectedPool={() => {}} // No longer needed
            pool={pair}
          />
        ))}
    </>
  )
}

// Position action buttons - used in My Positions
export function PositionActionButtons({ pool }) {
  const { t } = useTranslation()
  const { mutateAsync: onHarvest, isPending: gaugeRewardsPending } = useClaimGaugeRewards()
  const [isManageOpen, setIsManageOpen] = useState(false)
  const { mutate: onClaimFees, isPending: feesPending } = useClaimFees()
  const chainId = useChainId()
  const extraRewardTokens = collectExtraRewardTokens([pool])[pool.gauge?.address]
  const feesInUsd = useMemo(() => {
    const fees0 = pool.account?.token0claimable?.times(pool.token0.price) || ZERO_VALUE
    const fees1 = pool.account?.token1claimable?.times(pool.token1.price) || ZERO_VALUE
    return fees0.plus(fees1)
  }, [pool])
  const isLoading = gaugeRewardsPending || feesPending
  const handleClaim = async () => {
    try {
      if (pool?.account?.earnedUsd?.gt(0)) {
        await onHarvest({
          gaugeAddress: pool.gauge?.address,
          tokens: extraRewardTokens, // Pass extra reward tokens if they exist
        })
      }
      if (feesInUsd.gt(0)) {
        await onClaimFees({ pair: pool })
      }
    } catch (error) {
      console.error('Failed to claim rewards:', error)
    }
  }

  return (
    <div className='flex w-full items-center gap-2 lg:w-auto'>
      <EmphasisButton className='flex-1' onClick={() => setIsManageOpen(true)}>
        {t('Add')}
      </EmphasisButton>

      <EmphasisButton
        className='min-w-[90px] flex-1 whitespace-nowrap'
        onClick={handleClaim}
        isLoading={isLoading}
        disabled={(!pool?.account?.earnedUsd?.gt(0) && !feesInUsd.gt(0)) || isLoading}
      >
        {isLoading ? t('Claiming') : t('Claim')}
      </EmphasisButton>
      {isManageOpen &&
        (isFeatureEnabled(chainId, FeatureFlag.V2ManageLiquidity) ? (
          <ManageLiquidityModalV2 isOpen={isManageOpen} onClose={() => setIsManageOpen(false)} pair={pool} />
        ) : (
          <ManageLiquidityModal
            popup={isManageOpen}
            setPopup={setIsManageOpen}
            setSelectedPool={() => {}}
            pool={pool}
            isSingleDeposit={pool?.manager === Manager.ICHI || pool?.variant === PoolVariant.UNIV4}
          />
        ))}
    </div>
  )
}

// Global Add Liquidity button - used in the header
export function AddLiquidityGlobalButton() {
  const [isAddLiquidityOpen, setIsAddLiquidityOpen] = useState(false)
  const { t } = useTranslation()

  return (
    <>
      <PrimaryButton className='w-full lg:w-auto lg:min-w-[185px]' onClick={() => setIsAddLiquidityOpen(true)}>
        {t('Add Liquidity')}
      </PrimaryButton>

      {isAddLiquidityOpen && <AddLiquidityModal popup={isAddLiquidityOpen} setPopup={setIsAddLiquidityOpen} />}
    </>
  )
}

// Global Claim All button - used in header for My Positions
export function ClaimAllButton({ positionsWithRewards }) {
  const { t } = useTranslation()
  const { data: pools } = usePools()
  const userPools = useMemo(() => pools.filter(item => item?.account?.totalLp?.gt(0) ?? false), [pools])
  const { data: merklRewards } = useGetAllRewardsMerkl()
  const { mutateAsync: claimAllRewards, isPending: isClaimAllPending } = useClaimAllGaugeRewards()
  const { mutateAsync: claimAllMerklRewards, isPending: isClaimAllMerklPending } = useClaimRewardMerkl()
  const { mutate: onClaimFees, isPending: feesPending } = useClaimFees()
  const totalRewardsMerkl = merklRewards?.totalUsd || 0
  const totalRewards = React.useMemo(
    () =>
      positionsWithRewards.reduce((total, pair) => {
        const pairRewards = pair.subpools?.reduce(
          (poolTotal, pool) => poolTotal.plus(pool.account?.earnedUsd || 0),
          new BigNumber(0),
        )
        return total.plus(pairRewards || 0)
      }, new BigNumber(0)),
    [positionsWithRewards],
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

  const totalAllRewards = totalRewards.plus(totalRewardsMerkl).plus(totalFeesInUsd)
  const isClaimPending = isClaimAllPending || isClaimAllMerklPending || feesPending

  const handleClaimAll = async () => {
    try {
      const claimSteps = []
      const claimOperations = []

      if (totalRewards.gt(0)) {
        const gaugeAddresses = positionsWithRewards
          .flatMap(pair => pair.subpools)
          .filter(pool => pool?.account?.earnedUsd?.gt(0))
          .map(pool => pool.gauge.address)

        const extraRewardTokensByGauge = collectExtraRewardTokens(positionsWithRewards)

        const amount = positionsWithRewards.reduce((total, pair) => {
          const pairRewards = pair.subpools?.reduce(
            (poolTotal, pool) => poolTotal.plus(pool.account?.earnedUsd || 0),
            new BigNumber(0),
          )
          return total.plus(pairRewards || 0)
        }, new BigNumber(0))

        claimSteps.push({
          title: 'Claim All Rewards',
          description: `Claiming rewards from ${gaugeAddresses.length} gauges`,
        })
        claimOperations.push(() =>
          claimAllRewards({
            gaugeAddresses,
            extraRewardTokensByGauge,
            amount: formatAmount(amount),
          }),
        )
      }

      for (const pool of userPools) {
        if (pool.account?.token0claimable?.gt(0) || pool.account?.token1claimable?.gt(0)) {
          claimSteps.push({
            title: 'Claim Fees',
            description: `Claiming fees for ${pool.symbol}`,
          })
          claimOperations.push(() => onClaimFees({ pair: pool as any }))
        }
      }

      if (totalRewardsMerkl > 0) {
        claimSteps.push({
          title: 'Claim Reward Merkl',
          description: 'Claiming reward Merkl',
        })
        claimOperations.push(() => claimAllMerklRewards({ userRewards: merklRewards?.chainRewards }))
      }

      if (claimOperations.length > 0) {
        startTransactionGroup({
          title: 'Claim All Rewards',
          description: 'Claiming all rewards',
          steps: claimSteps,
        })

        for (const operation of claimOperations) {
          await operation()
        }
      }
    } catch (error) {
      console.error('Failed to claim all rewards:', error)
    }
  }

  return (
    <PrimaryButton
      className='w-full lg:w-auto lg:min-w-[185px]'
      onClick={handleClaimAll}
      disabled={isClaimPending || totalAllRewards.isZero()}
    >
      {isClaimPending ? t('Claiming...') : `${t('Claim All')} ($${formatAmount(totalAllRewards)})`}
    </PrimaryButton>
  )
}

export function IntegralPositionActionButtons({
  poolId,
  tokenId,
  pool,
}: {
  poolId: Address
  tokenId: number
  pool: Pool
}) {
  const [isManageOpen, setIsManageOpen] = useState(false)
  const formattedPositions = useFormattedIntegralPositions(poolId)
  const findPosition = formattedPositions.find(position => +position.id === tokenId)
  return (
    <>
      <EmphasisButton className='flex-1' onClick={() => setIsManageOpen(true)}>
        Manage
      </EmphasisButton>
      {findPosition && (
        <ManageIntegralPositionModal
          popup={isManageOpen}
          setPopup={setIsManageOpen}
          poolId={poolId}
          findPosition={findPosition}
          pool={pool}
        />
      )}
    </>
  )
}

export function ManagePositionButton({ pool }: { pool: any }) {
  const [isManageOpen, setIsManageOpen] = useState(false)
  return (
    <>
      <EmphasisButton className='flex-1' onClick={() => setIsManageOpen(true)}>
        Manage
      </EmphasisButton>
      {isManageOpen && <ManagePositionModal popup={isManageOpen} setPopup={setIsManageOpen} strategy={pool} />}
    </>
  )
}
