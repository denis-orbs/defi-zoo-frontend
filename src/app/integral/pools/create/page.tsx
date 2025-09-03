'use client'

import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'

import Box from '@/components/box'
import { TextIconButton } from '@/components/buttons/IconButton'
import AddLiquidity from '@/components/common/AddLiquidity'
import IntegralPoolCreate from '@/components/integral/pools/IntegralPoolCreate'
import Selection from '@/components/selection'
import { TextHeading } from '@/components/typography'
import { ArrowLeftIcon } from '@/svgs'

export default function PoolsCreatePage() {
  const [showCreatePosition, setShowCreatePosition] = useState<boolean>(true)
  const { t } = useTranslation()
  const [currentStep, setCurrentStep] = useState<number>(0)

  const viewSelections = React.useMemo(
    () => [
      {
        label: t('Create Pool'),
        active: showCreatePosition,
        onClickHandler: () => setShowCreatePosition(true),
      },
      {
        label: t('Add Liquidity'),
        active: !showCreatePosition,
        onClickHandler: () => setShowCreatePosition(false),
      },
    ],
    [showCreatePosition, t],
  )

  return (
    <div className='mx-auto w-full max-w-7xl p-4 lg:p-6'>
      {/* Header */}
      <div className='mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <TextHeading className='text-2xl font-bold lg:text-3xl'>Add Liquidity</TextHeading>
          <p className='mt-1 text-sm text-neutral-400'>Create a new pool or add liquidity to an existing pool</p>
        </div>
        <Selection className='w-[360px]' data={viewSelections} isFull />
      </div>
      <div className='mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2'>
        {showCreatePosition && (
          <Box className='flex flex-col gap-2 overflow-hidden'>
            <IntegralPoolCreate showCreatePosition={showCreatePosition} setShowCreatePosition={setShowCreatePosition} />
          </Box>
        )}
        {!showCreatePosition && (
          <Box className='flex flex-col gap-2 overflow-hidden'>
            <div className='inline-flex w-full items-center justify-between px-4 pb-3 pt-6 lg:px-6 '>
              <div className='flex items-center'>
                {currentStep > 0 && (
                  <TextIconButton Icon={ArrowLeftIcon} className='mr-2' onClick={() => setCurrentStep(0)} />
                )}
                <div className=' text-xl font-semibold text-neutral-50 lg:text-xl'>
                  {currentStep > 0 ? 'Back' : 'Add Liquidity'}
                </div>
              </div>
            </div>
            <AddLiquidity currentStep={currentStep} setCurrentStep={setCurrentStep} isModal pool={null} />
          </Box>
        )}
      </div>
    </div>
  )
}
