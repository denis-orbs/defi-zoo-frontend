'use client'

import React from 'react'

import { PrimaryButton, SecondaryButton } from '@/components/buttons/Button'
import { OnboardingConfig } from '@/config/content'

interface TutorialHomeProps {
  content: OnboardingConfig['home']
  availableTutorials: string[]
  onSelectTutorial: (tutorial: string) => void
}

const tutorialLabels: Record<string, string> = {
  perpsTrading: 'Perps Trading',
  provideLiquidity: 'Provide Liquidity',
  swapping: 'Swapping',
  lockAndVote: 'Lock & Vote',
  earnOptions: 'Earn Options',
  introduction: 'Explore the basics',
}

export default function TutorialHome({ content, availableTutorials, onSelectTutorial }: TutorialHomeProps) {
  const regularTutorials = availableTutorials.filter(t => t !== 'introduction')
  const hasIntroduction = availableTutorials.includes('introduction')
  const IntroductionButton = content.introductionButtonVariant === 'primary' ? PrimaryButton : SecondaryButton

  return (
    <div className='flex flex-col gap-4 p-6'>
      <div className='mb-4 flex flex-col items-start gap-2'>
        <h2 className='mb-4 text-xl font-semibold text-neutral-50'>{content.question}</h2>
        {content.subtitle && <h3 className='text-base font-semibold text-neutral-50'>{content.subtitle}</h3>}
        <p className='text-xs text-neutral-200 lg:text-sm'>{content.description}</p>
      </div>
      <p className='text-base font-semibold text-neutral-50'>Pick a topic, start learning:</p>

      <div className='grid grid-cols-2 gap-4'>
        {regularTutorials.map(tutorial => (
          <SecondaryButton key={tutorial} onClick={() => onSelectTutorial(tutorial)} className='p-2 text-sm'>
            {tutorialLabels[tutorial] || tutorial}
          </SecondaryButton>
        ))}
      </div>

      {hasIntroduction && (
        <div className='flex flex-col items-center gap-4'>
          <span className='text-sm font-semibold text-neutral-50'>OR</span>
          <IntroductionButton onClick={() => onSelectTutorial('introduction')} className='p-2 text-sm'>
            Explore the basics
          </IntroductionButton>
        </div>
      )}
    </div>
  )
}
