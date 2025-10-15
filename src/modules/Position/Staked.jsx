import React, { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { GreenBadge } from '@/components/badges/Badge'
import Box from '@/components/box'
import { EmphasisButton, OutlinedButton } from '@/components/buttons/Button'
import IconGroup from '@/components/icongroup'
import CustomTooltip from '@/components/tooltip'
import { Paragraph, TextHeading, TextSubHeading } from '@/components/typography'
import { useProject } from '@/context/ProjectProvider'
import { collectExtraRewardTokens, formatAmount, ZERO_VALUE } from '@/lib/utils'
import { useClaimFees } from '@/state/pairs/hooks'
import { useClaimGaugeRewards, useGaugeUnstake } from '@/state/pools/hooks'
import { InfoIcon } from '@/svgs'

import AddPositionModal from './AddPositionModal'
import GaugeManageModal from './GaugeManageModal'

export default function Staked({ pool }) {
  const [popup, setPopup] = useState(false)
  const [addPopup, setAddPopup] = useState(false)
  const { mutate: onGaugeUnstake, isPending: unstakePending } = useGaugeUnstake()
  const { mutate: onGaugeHarvest, isPending: harvestPending } = useClaimGaugeRewards()
  const { mutate: onClaimFees, isPending: feesPending } = useClaimFees()
  const { currentProject } = useProject()
  const { t } = useTranslation()
  const isLoading = harvestPending || feesPending
  const token0Percent = useMemo(() => {
    const token0InUsd = pool.account.staked0.times(pool.token0.price)
    return token0InUsd.div(pool.account.stakedUsd).times(100).toFixed(2)
  }, [pool])
  const feesInUsd = useMemo(() => {
    const fees0 = pool.account.token0claimable?.times(pool.token0.price) || ZERO_VALUE
    const fees1 = pool.account.token1claimable?.times(pool.token1.price) || ZERO_VALUE
    return fees0.plus(fees1)
  }, [pool])

  const extraRewardTokens = collectExtraRewardTokens([pool])[pool.gauge.address]
  const handleClaim = async () => {
    try {
      if (pool?.account?.earnedUsd?.gt(0)) {
        onGaugeHarvest({
          gaugeAddress: pool.gauge.address,
          amountUSD: formatAmount(pool.account?.earnedUsd ?? 0),
          amount: formatAmount(pool.account?.gaugeEarned ?? 0),
          tokens: extraRewardTokens,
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
    <Box className='flex flex-col gap-4'>
      <div className='flex items-start justify-between'>
        <div className='flex items-center gap-3'>
          <IconGroup
            className='-space-x-2'
            classNames={{ image: 'w-8 h-8 outline-2' }}
            logo1={pool.token0.logoURI}
            logo2={pool.token1.logoURI}
          />
          <div className='flex flex-col'>
            <TextHeading>{pool.symbol.split(' ')[0]}</TextHeading>
            <TextSubHeading>{pool.title}</TextSubHeading>
          </div>
        </div>
        <GreenBadge>{t('Staked')}</GreenBadge>
      </div>
      <div className='flex flex-col gap-3'>
        {pool.gauge.apr > 0 && (
          <div className='flex items-center justify-between'>
            <Paragraph className='text-sm'>{t('APR')}</Paragraph>
            <TextHeading>{formatAmount(pool.gauge.apr, true)}%</TextHeading>
          </div>
        )}
        <div className='flex items-center justify-between'>
          <Paragraph className='text-sm'>{t('Deposit Value in USD')}</Paragraph>
          <TextHeading>${formatAmount(pool.account.stakedUsd, true)}</TextHeading>
        </div>
        <div className='flex items-center justify-between'>
          <Paragraph className='text-sm'>
            {pool.token0.symbol} {t('Deposit')}
          </Paragraph>
          <div className='flex gap-1'>
            <TextHeading>{`${formatAmount(pool.account.staked0, true)}`}</TextHeading>
            <TextSubHeading>{`(${formatAmount(token0Percent, true)}%)`}</TextSubHeading>
          </div>
        </div>
        <div className='flex items-center justify-between'>
          <Paragraph className='text-sm'>
            {pool.token1.symbol} {t('Deposit')}
          </Paragraph>
          <div className='flex gap-1'>
            <TextHeading>{`${formatAmount(pool.account.staked1, true)}`}</TextHeading>
            <TextSubHeading>({formatAmount(100 - token0Percent, true)}%)</TextSubHeading>
          </div>
        </div>
        <div className='flex items-center justify-between'>
          <Paragraph className='text-sm'>{t('Rewards')}</Paragraph>
          <div className='flex items-center gap-1'>
            <TextHeading>${formatAmount(pool.account.earnedUsd, true)}</TextHeading>
            <InfoIcon className='h-4 w-4 stroke-neutral-400' data-tooltip-id={`net-${pool.address}`} />
            <CustomTooltip id={`net-${pool.address}`} key={`net-${pool.address}`}>
              {pool.account.gaugeEarned && (
                <p>{`${formatAmount(pool.account.gaugeEarned)} ${currentProject.oToken.symbol}`}</p>
              )}
              {pool.account?.extraRewards?.map(reward => (
                <p>{`${formatAmount(reward.formattedAmount, true)} ${reward.symbol}`}</p>
              ))}
            </CustomTooltip>
          </div>
        </div>
      </div>
      <div className='mt-auto flex w-full gap-3'>
        <OutlinedButton className='w-full' onClick={() => setPopup(true)}>
          {t('Unstake')}
        </OutlinedButton>
        <OutlinedButton
          className='w-full'
          onClick={handleClaim}
          disabled={(!pool?.account?.earnedUsd?.gt(0) && !feesInUsd.gt(0)) || isLoading}
        >
          {t('Claim')}
        </OutlinedButton>
        <EmphasisButton
          className='w-full'
          onClick={() => {
            setAddPopup(true)
          }}
        >
          {t('Add')}
        </EmphasisButton>
      </div>
      <GaugeManageModal
        title='Unstake LP'
        pair={pool}
        balance={pool.account?.gaugeBalance}
        label='Unstake'
        popup={popup}
        setPopup={setPopup}
        onGaugeManage={onGaugeUnstake}
        pending={unstakePending}
      />
      <AddPositionModal popup={addPopup} setPopup={setAddPopup} strategy={pool} />
    </Box>
  )
}
