'use client'

import { useTranslations } from 'next-intl'
import React, { useState } from 'react'
import { useChainId } from 'wagmi'

import ManageLiquidityModalV2 from '@/components/addLiquidity/manageLiquidityModal'
import { EmphasisButton } from '@/components/buttons/Button'
import { FeatureFlag, isFeatureEnabled } from '@/config/featureFlag'
import { useClaimGaugeRewards } from '@/state/pools/hooks'

import ManageLiquidityModal from './ManageLiquidityModal'

// Pool action button - used in main pools list
export function AddLiquidityButton({ pair }) {
  const [isManageOpen, setIsManageOpen] = useState(false)
  const chainId = useChainId()
  const t = useTranslations()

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
            isSingleDeposit={pair?.type?.includes('YieldIQ')}
          />
        ))}
    </>
  )
}

// Position action buttons - used in My Positions
export function PositionActionButtons({ pool }) {
  const t = useTranslations()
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
    <div className='flex w-full items-center gap-2'>
      <EmphasisButton className='flex-1' onClick={() => setIsManageOpen(true)}>
        {t('Add')}
      </EmphasisButton>

      <EmphasisButton
        className='flex-1'
        onClick={handleClaim}
        isLoading={isClaiming}
        disabled={!pool?.account?.gaugeEarned?.gt(0) || isClaiming}
      >
        {isClaiming ? t('Claiming...') : t('Claim')}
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
            isSingleDeposit={pool?.type?.includes('YieldIQ')}
          />
        ))}
    </div>
  )
}
