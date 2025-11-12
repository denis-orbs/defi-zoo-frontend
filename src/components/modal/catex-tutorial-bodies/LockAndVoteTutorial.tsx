'use client'

import React from 'react'

import { SecondaryButton, TextButton } from '@/components/buttons/Button'

interface LockAndVoteTutorialProps {
  onFinish: () => void
  onBackToStart: () => void
}

export default function LockAndVoteTutorial({ onFinish, onBackToStart }: LockAndVoteTutorialProps) {
  return (
    <div className='flex flex-col gap-6'>
      {/* Header */}
      <div className='flex w-fit flex-col items-start justify-start  px-6 pt-4'>
        <TextButton onClick={onBackToStart} className='px-0 py-1 text-xs hover:bg-transparent focus:border-none'>
          ← Back to start
        </TextButton>
        <h2 className='flex-1 text-center text-xl font-semibold text-neutral-50'>Lock CATX and Vote</h2>
        <p className='text-sm text-neutral-200'>
          Lock CATX tokens into veCATX, and vote on liquidity pools to influence emission distribution.
        </p>
      </div>

      {/* Content */}
      <div className='flex flex-col gap-4 px-6'>
        <p className='font-semibold text-neutral-50'>How You Earn:</p>
        <ul className='list-disc pl-5 text-sm text-neutral-200'>
          <li>Share of trading fees and bribes from the pools you support</li>
          <li>Direct emissions to specific pools to enhance rewards</li>
        </ul>
      </div>

      {/* Footer */}
      <div className='flex flex-col items-center gap-4 px-6 pb-6'>
        <SecondaryButton className='p-2 text-sm' onClick={onFinish}>
          Explore Lock & Vote
        </SecondaryButton>
      </div>
    </div>
  )
}
