'use client'

import React from 'react'

import { SecondaryButton, TextButton } from '@/components/buttons/Button'

import StepIndicator from './StepIndicator'

interface IntroductionTutorialProps {
  currentStep: number
  totalSteps: number
  onNext: () => void
  onFinish: () => void
  onBackToStart: () => void
}

const stepContent = {
  1: {
    title: 'Trade Perpetuals',
    content: (
      <>
        <p className='text-sm text-neutral-200'>
          Access on-chain perpetuals with deep aggregated liquidity and fast, self-custodial trading, with CeFi-level
          execution.
        </p>
        <p className='font-semibold text-neutral-50'>You can:</p>
        <ul className='list-disc pl-5 text-sm text-neutral-200'>
          <li>Open long or short positions with leverage</li>
          <li>Manage margin, funding rates, and PnL</li>
          <li>Earn Ionex Points and qualify for future airdrop</li>
        </ul>
      </>
    ),
  },
  2: {
    title: 'Provide Liquidity & Earn',
    content: (
      <>
        <p className='text-sm text-neutral-200'>
          Supply liquidity to Ionex pools and become the backbone of on-chain trading..
        </p>
        <p className='font-semibold text-neutral-50'>You can:</p>
        <ul className='list-disc pl-5 text-sm text-neutral-200'>
          <li>Earn Ionex Points and oINX emissions (coming soon)</li>
          <li>Use manual or upcoming ALM strategies</li>
        </ul>
      </>
    ),
  },
  3: {
    title: 'Lock, Vote & Grow',
    content: (
      <>
        <p className='text-sm text-neutral-200'>
          Lock your INX tokens into veINX, your key to governance and weekly rewards.
        </p>
        <p className='font-semibold text-neutral-50'>You can:</p>
        <ul className='list-disc pl-5 text-sm text-neutral-200'>
          <li>Vote on pools to direct emissions</li>
          <li>Earn trading fees and incentives from the pools you voted for</li>
          <li>Redeem bveINX to increase your position</li>
        </ul>
      </>
    ),
  },
}

export default function IntroductionTutorial({
  currentStep,
  totalSteps,
  onNext,
  onFinish,
  onBackToStart,
}: IntroductionTutorialProps) {
  const content = stepContent[currentStep as keyof typeof stepContent]
  const isLastStep = currentStep === totalSteps

  return (
    <div className='flex flex-col gap-6'>
      {/* Header */}
      <div className='flex w-fit flex-col items-start justify-start  px-6 pt-4'>
        <TextButton onClick={onBackToStart} className='px-0 py-1 text-xs hover:bg-transparent focus:border-none'>
          ← Back to start
        </TextButton>
        <h2 className='flex-1 text-center text-xl font-semibold text-neutral-50'>What Can I Do on Ionex?</h2>
      </div>

      {/* Content */}
      <div className='flex flex-col gap-4 px-6'>
        <h3 className='text-lg font-semibold text-neutral-50'>{content.title}</h3>
        {content.content}
      </div>

      {/* Footer */}
      <div className='flex flex-col items-center gap-4 px-6 pb-6'>
        <StepIndicator currentStep={currentStep} totalSteps={totalSteps} />
        {isLastStep ? (
          <SecondaryButton className='px-6 py-2 text-sm' onClick={onFinish}>
            Finish
          </SecondaryButton>
        ) : (
          <SecondaryButton className='px-6 py-2 text-sm' onClick={onNext}>
            Next
          </SecondaryButton>
        )}
      </div>
    </div>
  )
}
