'use client'

import React, { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { zeroAddress } from 'viem'

import TokenAmountRow from '@/app/pools/TokenAmountRow'
import { PrimaryButton } from '@/components/buttons/Button'
import AddLiquidity from '@/components/common/AddLiquidity'
import Modal from '@/components/modal'
import Selection from '@/components/selection'
import CustomTooltip from '@/components/tooltip'
import { mergeRewards } from '@/lib/rewards'
import { collectExtraRewardTokens, formatAmount, ZERO_VALUE } from '@/lib/utils'
import { useOptionsToken } from '@/state/assets'
import { useClaimFees } from '@/state/pairs/hooks'
import { useClaimGaugeRewards } from '@/state/pools/hooks'
import { Manager } from '@/state/pools/types'
import { InfoIcon } from '@/svgs'

import RemovePosition from './RemovePosition'
import UnstakePosition from './UnstakePosition'
import PoolTitle from '../PoolTitle'

export default function ManagePositionModal({ popup, setPopup, strategy }) {
  const { t } = useTranslation()
  const { data: optionsToken } = useOptionsToken()
  const [indexTab, setIndexTab] = useState(0)
  const currentStep = useMemo(
    () => (strategy.fusion || strategy.gamma || strategy.manager === Manager.CLASSIC ? 1 : 2),
    [strategy],
  )
  const { mutateAsync: onHarvest, isPending: gaugeRewardsPending } = useClaimGaugeRewards()
  const { mutate: onClaimFees, isPending: feesPending } = useClaimFees()
  const hasGaugeBalance = useMemo(() => strategy?.account?.gaugeBalance?.gt?.(0), [strategy])
  const manageSelections = useMemo(
    () => [
      {
        label: 'Add',
        active: indexTab === 0,
        onClickHandler: () => {
          setIndexTab(0)
        },
      },
      {
        label: 'Remove',
        active: indexTab === 1,
        onClickHandler: () => {
          setIndexTab(1)
        },
      },
      ...(hasGaugeBalance
        ? [
            {
              label: 'Unstake',
              active: indexTab === 2,
              onClickHandler: () => {
                setIndexTab(2)
              },
            },
          ]
        : []),
    ],
    [indexTab, hasGaugeBalance],
  )
  const feesInUsd = useMemo(() => {
    const fees0 = strategy.account?.token0claimable?.times(strategy.token0.price) || ZERO_VALUE
    const fees1 = strategy.account?.token1claimable?.times(strategy.token1.price) || ZERO_VALUE
    return fees0.plus(fees1)
  }, [strategy])
  const extraRewardTokens = collectExtraRewardTokens([strategy])[strategy.gauge?.address]
  const totalClaimable = useMemo(
    () => strategy?.account?.earnedUsd?.plus(feesInUsd),
    [strategy?.account?.earnedUsd, feesInUsd],
  )
  const handleClaim = async () => {
    try {
      if (strategy?.account?.earnedUsd?.gt(0)) {
        await onHarvest({
          gaugeAddress: strategy.gauge?.address,
          tokens: extraRewardTokens,
        })
      }
      if (feesInUsd.gt(0)) {
        await onClaimFees({ pair: strategy })
      }
    } catch (error) {
      console.error('Failed to claim rewards:', error)
    }
  }
  const isLoading = gaugeRewardsPending || feesPending

  return (
    <Modal
      isOpen={popup}
      title='Manage Position'
      closeModal={() => {
        setPopup(false)
      }}
    >
      <div className='inline-flex w-full flex-col gap-5 p-3 lg:px-6'>
        <div className='flex items-center justify-between rounded-lg bg-neutral-800'>
          <PoolTitle strategy={strategy} />
          <div className='flex items-center pr-3'>
            <PrimaryButton
              className='w-full'
              onClick={handleClaim}
              isLoading={isLoading}
              disabled={totalClaimable.lte(0) || isLoading}
            >
              <span className='text-xs'>
                {isLoading ? t('Claiming') : `${t('Claim')} (${formatAmount(totalClaimable)})`}
              </span>
              <InfoIcon className='size-4 stroke-neutral-400' data-tooltip-id={`manage-rewards-${strategy?.address}`} />
              <CustomTooltip id={`manage-rewards-${strategy?.address}`}>
                <div className='flex flex-col gap-1'>
                  {strategy.gauge?.address !== zeroAddress && (
                    <TokenAmountRow
                      logoURI={optionsToken?.logoURI}
                      symbol={optionsToken?.symbol}
                      amount={strategy.account?.gaugeEarned.toNumber()}
                    />
                  )}
                  {strategy.positions?.length > 0 &&
                    strategy.positions[0].extraRewards.map((reward, index) => (
                      <TokenAmountRow
                        key={`pos-extrareward-${reward.address}-${index}`}
                        logoURI={reward?.logoURI}
                        symbol={reward?.symbol}
                        amount={reward?.formattedAmount}
                      />
                    ))}
                  <TokenAmountRow
                    logoURI={strategy?.token0?.logoURI}
                    symbol={strategy?.token0?.symbol}
                    amount={strategy.account?.token0claimable.toNumber()}
                  />
                  <TokenAmountRow
                    logoURI={strategy?.token1?.logoURI}
                    symbol={strategy?.token1?.symbol}
                    amount={strategy.account?.token1claimable.toNumber()}
                  />
                  {mergeRewards(strategy.extraRewards).map(reward => (
                    <TokenAmountRow
                      key={`extrareward-${reward.tokenAddress}`}
                      logoURI={reward?.logoURI}
                      symbol={reward?.symbol}
                      amount={reward?.amount}
                    />
                  ))}
                </div>
              </CustomTooltip>
            </PrimaryButton>
          </div>
        </div>
        <Selection data={manageSelections} isFull />
      </div>
      {indexTab === 0 && (
        <>
          <p className='px-3 pt-3 font-medium text-white lg:px-6'>Add Liquidity Options</p>
          <AddLiquidity pool={strategy} currentStep={currentStep} isModal isAdd />
        </>
      )}
      {indexTab === 1 && <RemovePosition strategy={strategy} setPopup={setPopup} isManage />}
      {indexTab === 2 && <UnstakePosition pair={strategy} />}
    </Modal>
  )
}
