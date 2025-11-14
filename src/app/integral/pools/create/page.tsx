'use client'

import React, { useState } from 'react'

import Box from '@/components/box'
import { TextIconButton } from '@/components/buttons/IconButton'
import AddLiquidity from '@/components/common/AddLiquidity'
import { TextHeading } from '@/components/typography'
import { ArrowLeftIcon } from '@/svgs'

export default function PoolsCreatePage() {
  const [currentStep, setCurrentStep] = useState<number>(0)

  return (
    <div className='mx-auto w-full max-w-7xl p-4 lg:p-6'>
      <div className='mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <TextHeading className='text-2xl font-bold lg:text-3xl'>Add Liquidity</TextHeading>
          <p className='mt-1 text-sm text-neutral-400'>Create a new pool or add liquidity to an existing pool</p>
        </div>
      </div>
      <Box className='flex flex-col gap-2 overflow-hidden'>
        <div className='inline-flex w-full items-center justify-between px-4 pb-3 pt-6 lg:px-6 '>
          <div className='flex items-center'>
            {currentStep > 0 && (
              <TextIconButton Icon={ArrowLeftIcon} className='mr-2' onClick={() => setCurrentStep(0)} />
            )}
            <div className=' text-xl font-semibold text-neutral-50 lg:text-xl'>{currentStep > 0 ? 'Back' : ''}</div>
          </div>
        </div>
        <AddLiquidity currentStep={currentStep} setCurrentStep={setCurrentStep} isModal pool={null} />
      </Box>
    </div>
  )
}
