'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'
import React, { useState } from 'react'

import { Warning } from '@/components/alert'
import { TertiaryButton } from '@/components/buttons/Button'
import CheckBox from '@/components/checkbox'
import { useCatchupEpochs, useNeedsEpochCatchup } from '@/state/rewards'
import { VeNFT } from '@/state/veNFT'
import { AlertTriangleIcon, InfoCircleWhite } from '@/svgs'

type CatchupWarningProps = {
  veNft: VeNFT | null
}

export default function CatchupWarning({ veNft }: CatchupWarningProps) {
  const t = useTranslations()
  const { data: catchupData } = useNeedsEpochCatchup(veNft)
  const { mutateAsync: catchupEpochs, isPending } = useCatchupEpochs()
  const [showCatchupDetails, setShowCatchupDetails] = useState(false)
  const [catchingUpId, setCatchingUpId] = useState<string | null>(null)

  const { nftIsOld = false, needsCatchup = false, affectedGauges = [] } = catchupData || {}

  if (!nftIsOld && !needsCatchup) return null

  const handleCatchup = gauge => {
    if (!veNft) return

    setCatchingUpId(`${gauge.address}-${gauge.type}`)
    catchupEpochs(
      { pool: gauge, veNft },
      {
        onSuccess: () => setCatchingUpId(null),
        onError: () => setCatchingUpId(null),
      },
    )
  }

  return (
    <div className='flex flex-col gap-3'>
      <Warning className='border border-primary-600 bg-primary-900/20 p-3'>
        <div className='flex flex-col gap-2'>
          {nftIsOld && (
            <div className='flex items-center gap-2'>
              <AlertTriangleIcon className='h-4 w-4 flex-shrink-0 text-primary-500' />
              <span className='text-sm font-medium text-primary-500'>
                {t('Your veNFT is older than 50 epochs - consider merging to a newer one')}
              </span>
            </div>
          )}

          {needsCatchup && (
            <div className={`${nftIsOld ? 'mt-1 border-t border-primary-700/50 pt-2' : ''} flex items-center gap-2`}>
              <InfoCircleWhite className='h-4 w-4 flex-shrink-0 text-primary-500' />
              <label htmlFor='show-catchup' className='cursor-pointer text-xs'>
                {t('Missing rewards? Catch up your votes')}
              </label>
              <CheckBox
                id='show-catchup'
                className='h-4 w-4 !p-0'
                checked={showCatchupDetails}
                setChecked={() => setShowCatchupDetails(!showCatchupDetails)}
              />
            </div>
          )}
        </div>
      </Warning>

      {showCatchupDetails && needsCatchup && (
        <div className='flex flex-col gap-2'>
          {affectedGauges.map(gauge => (
            <div
              key={`${gauge.address}-${gauge.type}`}
              className='flex items-center justify-between rounded-lg border border-primary-800/30 bg-primary-900/10 p-2'
            >
              <div className='flex items-center gap-2'>
                <div className='relative h-7 w-7 overflow-hidden rounded-full'>
                  {gauge.token0?.logoURI && (
                    <Image src={gauge.token0.logoURI} alt={gauge.token0.symbol || ''} fill className='object-contain' />
                  )}
                </div>
                {gauge.token1 && (
                  <div className='border-background relative -ml-3 h-7 w-7 overflow-hidden rounded-full border-2'>
                    {gauge.token1.logoURI && (
                      <Image
                        src={gauge.token1.logoURI}
                        alt={gauge.token1.symbol || ''}
                        fill
                        className='object-contain'
                      />
                    )}
                  </div>
                )}
                <div className='flex flex-col'>
                  <span className='text-xs font-medium'>{gauge.symbol}</span>
                  <span className='text-xs text-gray-400'>
                    {gauge.typeNote || gauge.type} • {gauge.epochsPassed}{' '}
                    {gauge.epochsPassed === 1 ? t('epoch') : t('epochs')}
                  </span>
                </div>
              </div>
              <TertiaryButton
                onClick={() => handleCatchup(gauge)}
                disabled={isPending}
                className='min-w-20 border-primary-600 bg-primary-900/20 py-1 text-xs text-primary-500 hover:bg-primary-900/30'
              >
                {catchingUpId === `${gauge.address}-${gauge.type}` ? t('Catching up...') : t('Catch up')}
              </TertiaryButton>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
