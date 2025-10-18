'use client'

import React from 'react'

import { SecondaryButton, TextButton } from '@/components/buttons/Button'

interface EarnOptionsTutorialProps {
  onFinish: () => void
  onBackToStart: () => void
}

export default function EarnOptionsTutorial({ onFinish, onBackToStart }: EarnOptionsTutorialProps) {
  return (
    <div className='flex flex-col gap-6'>
      {/* Header */}
      <div className='flex w-fit flex-col items-start justify-start  px-6 pt-4'>
        <TextButton onClick={onBackToStart} className='px-0 py-1 text-xs hover:bg-transparent focus:border-none'>
          ← Back to start
        </TextButton>
        <h2 className='flex-1 text-center text-xl font-semibold text-neutral-50'>Earn Option Tokens</h2>
        <p className='text-sm text-neutral-200'>Earn oINX and bveINX as part of the Ionex reward system.</p>
      </div>
      {/* Content */}
      <div className='flex flex-col gap-4 px-6'>
        <p className='font-semibold text-neutral-50'>How You Earn:</p>
        <ul className='list-disc pl-5 text-sm text-neutral-200'>
          <li>oINX: Redeem 1:1 for veINX or at a discount for $INX</li>
          <li>bveINX: Convert 1:1 into veINX for long-term rewards</li>
        </ul>
      </div>

      {/* Footer */}
      <div className='flex flex-col items-center gap-4 px-6 pb-6'>
        <SecondaryButton className='p-2 text-sm' onClick={onFinish} disabled>
          Explore Options
        </SecondaryButton>
      </div>
    </div>
  )
}
