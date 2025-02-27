'use client'

import { BigNumber } from 'bignumber.js'
import { useTranslations } from 'next-intl'
import React, { useMemo } from 'react'

import OptionsSwap from '@/app/dashboard/options/optionsSwap'
import { Info } from '@/components/alert'
import { PrimaryButton } from '@/components/buttons/Button'
import { useProject } from '@/context/ProjectProvider'
import { formatAmount } from '@/lib/utils'
import { useClaimAllGaugeRewards, usePools } from '@/state/pools'

export default function OptionsPage() {
  const { currentProject } = useProject()
  const { data: pools } = usePools()
  const farmedPools = pools.filter(item => item?.account?.gaugeEarned?.gt(0) ?? false)
  const { mutate: onGaugeAllHarvest, isPending: pendingAll } = useClaimAllGaugeRewards()
  const t = useTranslations()

  const totalFarmed = useMemo(
    () =>
      farmedPools?.reduce((sum, curr) => sum.plus(curr?.account?.gaugeEarned ?? new BigNumber(0)), new BigNumber(0)),
    [farmedPools],
  )

  return (
    <div className='flex flex-col gap-5'>
      <div className='flex flex-col items-start justify-between gap-6 lg:mx-40'>
        <Info className='justify-between border-transparent bg-transparent lg:p-0'>
          <div className='flex items-center gap-4'>
            <div className='flex flex-col gap-2'>
              <p className='hidden text-xl font-medium lg:block'>
                {currentProject.oToken.name} is the Emissions Options Token for the {currentProject.title} Ecosystem
              </p>
              <p className='text-xs md:text-base'>
                - Redeem for {currentProject.token.symbol}: Exchange {currentProject.oToken.name} for{' '}
                {currentProject.token.symbol} at a discounted rate.
              </p>
              <p className='text-xs md:text-base'>
                - Redeem for {currentProject.veNft.symbol}: Exchange {currentProject.oToken.name} for{' '}
                {currentProject.veNft.symbol} with 1:1 rate.
              </p>
              <p className='text-xs md:text-base'>
                - Redeem {currentProject.bToken.name} (bribe {currentProject.veNft.symbol}) for{' '}
                {currentProject.veNft.symbol}
              </p>
            </div>
          </div>
        </Info>
        <PrimaryButton
          className='w-full lg:w-auto'
          disabled={pendingAll || farmedPools?.length === 0}
          onClick={() => {
            if (!pendingAll) {
              onGaugeAllHarvest({
                gaugeAddresses: farmedPools.map(pool => pool.gauge.address),
                amount: formatAmount(totalFarmed),
              })
            }
          }}
        >
          {t('Claim All')}
        </PrimaryButton>
      </div>
      <OptionsSwap />
    </div>
  )
}
