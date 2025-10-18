'use client'

import React from 'react'

import { SecondaryButton, TextButton } from '@/components/buttons/Button'

interface ProvideLiquidityTutorialProps {
  onFinish: () => void
  onBackToStart: () => void
}

export default function ProvideLiquidityTutorial({ onFinish, onBackToStart }: ProvideLiquidityTutorialProps) {
  return (
    <div className='flex flex-col gap-6'>
      {/* Header */}
      <div className='flex w-fit flex-col items-start justify-start px-6 pt-4'>
        <TextButton onClick={onBackToStart} className='px-0 py-1 text-xs hover:bg-transparent focus:border-none'>
          ← Back to start
        </TextButton>
        <h2 className='flex-1 text-center text-xl font-semibold text-neutral-50'>Provide Liquidity</h2>
        <p className='text-sm text-neutral-200'>
          Supply liquidity to Ionex pools manually or through automated strategies (ALMs coming soon).
        </p>
      </div>

      {/* Content */}
      <div className='flex flex-col gap-4 px-6'>
        <p className='font-semibold text-neutral-50'>How You Earn:</p>
        <ul className='list-disc pl-5 text-sm text-neutral-200'>
          <li>Manual positions: Earn Ionex points</li>
          <li>ALM (staked): Earn oINX emissions (coming soon)</li>
          <li>ALM (unstaked): No rewards (coming soon)</li>
        </ul>
      </div>

      {/* Footer */}
      <div className='flex flex-col items-center gap-4 px-6 pb-6'>
        <SecondaryButton className='p-2 text-sm' onClick={onFinish}>
          Explore Liquidity Options
        </SecondaryButton>
      </div>
    </div>
  )
}
