'use client'

import React from 'react'

import { SecondaryButton, TextButton } from '@/components/buttons/Button'

interface SwappingTutorialProps {
  onFinish: () => void
  onBackToStart: () => void
}

export default function SwappingTutorial({ onFinish, onBackToStart }: SwappingTutorialProps) {
  return (
    <div className='flex flex-col gap-6'>
      {/* Header */}
      <div className='flex w-fit flex-col items-start justify-start  px-6 pt-4'>
        <TextButton onClick={onBackToStart} className='px-0 py-1 text-xs hover:bg-transparent focus:border-none'>
          ← Back to start
        </TextButton>
        <h2 className='flex-1 text-center text-xl font-semibold text-neutral-50'>Swap Tokens</h2>
        <p className='text-sm text-neutral-200'>Swap tokens seamlessly with optimized routes and minimal slippage.</p>
      </div>

      {/* Content */}
      <div className='flex flex-col gap-4 px-6'>
        <p className='font-semibold text-neutral-50'>What you can do:</p>
        <ul className='list-disc pl-5 text-sm text-neutral-200'>
          <li>Swap tokens across classic and concentrated pools</li>
          <li>Get best-price routing through integrated aggregators</li>
          <li>Customize trade preferences directly from the interface</li>
        </ul>
      </div>

      {/* Footer */}
      <div className='flex flex-col items-center gap-4 px-6 pb-6'>
        <SecondaryButton className='p-2 text-sm' onClick={onFinish}>
          Start Swapping
        </SecondaryButton>
      </div>
    </div>
  )
}
