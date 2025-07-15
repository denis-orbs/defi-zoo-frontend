'use client'

import { BigNumber } from 'bignumber.js'
import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useChainId } from 'wagmi'

import ManageLiquidityModalV2 from '@/components/addLiquidity/manageLiquidityModal'
import { EmphasisButton, PrimaryButton } from '@/components/buttons/Button'
import { FeatureFlag, isFeatureEnabled } from '@/config/featureFlag'
import { formatAmount } from '@/lib/utils'
import { useClaimAllGaugeRewards, useClaimGaugeRewards } from '@/state/pools/hooks'
import { ExtraRewardTokensByGauge, Manager, PoolVariant } from '@/state/pools/types'

import AddLiquidityModal from './addLiquidityModal'
import ManageLiquidityModal from './ManageLiquidityModal'

// Helper function to collect extra reward tokens from positions with rewards
const collectExtraRewardTokens = (positionsWithRewards: any[]): ExtraRewardTokensByGauge => {
  const extraRewardTokensByGauge: ExtraRewardTokensByGauge = {}

  positionsWithRewards.forEach(pair => {
    pair.subpools?.forEach(pool => {
      if (pool?.account?.earnedUsd?.gt(0)) {
        const extraRewardTokens =
          pool.account?.extraRewards?.filter(reward => reward.amount.gt(0)).map(reward => reward.address) || []

        if (extraRewardTokens.length > 0) {
          extraRewardTokensByGauge[pool.gauge.address] = extraRewardTokens
        }
      }
    })
  })

  return extraRewardTokensByGauge
}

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
  const { mutateAsync: onHarvest } = useClaimGaugeRewards()
  const [isManageOpen, setIsManageOpen] = useState(false)
  const [isClaiming, setIsClaiming] = useState(false)
  const chainId = useChainId()

  const handleClaim = async () => {
    try {
      setIsClaiming(true)
      // Get extra reward token addresses that have non-zero amounts
      const extraRewardTokens = pool.account?.extraRewards
        ?.filter(reward => reward.amount.gt(0))
        .map(reward => reward.address)

      await onHarvest({
        gaugeAddress: pool.gauge.address,
        tokens: extraRewardTokens, // Pass extra reward tokens if they exist
      })
    } catch (error) {
      console.error('Failed to claim rewards:', error)
    } finally {
      setIsClaiming(false)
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
        isLoading={isClaiming}
        disabled={!pool?.account?.earnedUsd?.gt(0) || isClaiming}
      >
        {isClaiming ? t('Claiming') : t('Claim')}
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
  const { mutateAsync: claimAllRewards, isPending: isClaimAllPending } = useClaimAllGaugeRewards()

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

  const handleClaimAll = async () => {
    try {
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

      await claimAllRewards({
        gaugeAddresses,
        extraRewardTokensByGauge,
        amount: formatAmount(amount),
      })
    } catch (error) {
      console.error('Failed to claim all rewards:', error)
    }
  }

  return (
    <PrimaryButton
      className='w-full lg:w-auto lg:min-w-[185px]'
      onClick={handleClaimAll}
      disabled={isClaimAllPending || totalRewards.isZero()}
    >
      {isClaimAllPending ? t('Claiming...') : `${t('Claim All')} ($${formatAmount(totalRewards)})`}
    </PrimaryButton>
  )
}
