'use client'

import React from 'react'

import { PrimaryButton, TextButton } from '@/components/buttons/Button'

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
    title: 'Trade Tokens',
    content: (
      <ul className='list-disc pl-5 text-sm text-neutral-200'>
        <li>Swap tokens across classic and concentrated pools</li>
        <li>Get optimized routing with aggregator integrations</li>
        <li>Customize trade preferences directly from the interface</li>
      </ul>
    ),
  },
  2: {
    title: 'Earn Rewards by Providing Liquidity',
    content: (
      <ul className='list-disc pl-5 text-sm text-neutral-200'>
        <li>Use Automated Liquidity Managers (ALMs) for hands-free yield </li>
        <li>Stake ALM positions to earn oCATX rewards</li>
        <li>Understand differences at a glance</li>
      </ul>
    ),
  },
  3: {
    title: 'Earn by Locking CATX (veCATX Voting)',
    content: (
      <ul className='list-disc pl-5 text-sm text-neutral-200'>
        <li>Lock CATX into veCATX and vote on emission gauges</li>
        <li>Earn a share of trading fees and incentives from voted pools</li>
        <li>Influence where emissions flow and maximize rewards</li>
      </ul>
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
        <h2 className='flex-1 text-center text-xl font-semibold text-neutral-50'>What Can I Do on Catex?</h2>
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
          <PrimaryButton onClick={onFinish}>Finish</PrimaryButton>
        ) : (
          <PrimaryButton onClick={onNext}>Next</PrimaryButton>
        )}
      </div>
    </div>
  )
}
