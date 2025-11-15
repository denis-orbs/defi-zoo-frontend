'use client'

import React from 'react'

import { PrimaryButton, SecondaryButton, TextButton } from '@/components/buttons/Button'
import { TutorialContent } from '@/config/content'

import StepIndicator from './StepIndicator'

interface IntroductionTutorialProps {
  content: TutorialContent
  currentStep: number
  totalSteps: number
  onNext: () => void
  onFinish: () => void
  onBackToStart: () => void
}

export default function IntroductionTutorial({
  content,
  currentStep,
  totalSteps,
  onNext,
  onFinish,
  onBackToStart,
}: IntroductionTutorialProps) {
  const step = content.steps?.[currentStep - 1]
  const isLastStep = currentStep === totalSteps
  const Button = content.buttonVariant === 'primary' ? PrimaryButton : SecondaryButton

  if (!step) return null

  return (
    <div className='flex flex-col gap-6'>
      {/* Header */}
      <div className='flex w-fit flex-col items-start justify-start  px-6 pt-4'>
        <TextButton onClick={onBackToStart} className='px-0 py-1 text-xs hover:bg-transparent focus:border-none'>
          ← Back to start
        </TextButton>
        <h2 className='flex-1 text-center text-xl font-semibold text-neutral-50'>{content.title}</h2>
      </div>

      {/* Content */}
      <div className='flex flex-col gap-4 px-6'>
        <h3 className='text-lg font-semibold text-neutral-50'>{step.title}</h3>
        {step.description && <p className='text-sm text-neutral-200'>{step.description}</p>}
        {step.items && (
          <ul className='list-disc pl-5 text-sm text-neutral-200'>
            {step.items.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        )}
        {step.sections?.map((section, sectionIndex) => (
          <div key={sectionIndex} className='flex flex-col gap-1'>
            {section.title && <p className='font-semibold text-neutral-50'>{section.title}</p>}
            {section.text && <p className='text-sm text-neutral-200'>{section.text}</p>}
            {section.items && (
              <ul className='list-disc pl-5 text-sm text-neutral-200'>
                {section.items.map((item, itemIndex) => (
                  <li key={itemIndex}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
        {isLastStep && content.completionMessage && (
          <div className='mt-2 flex flex-col rounded-lg border border-primary-600/50 bg-primary-900/30 p-4'>
            <p className='whitespace-pre-line text-sm text-neutral-200 md:text-base'>{content.completionMessage}</p>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className='flex flex-col items-center gap-4 px-6 pb-6'>
        <StepIndicator currentStep={currentStep} totalSteps={totalSteps} />
        {isLastStep ? <Button onClick={onFinish}>{content.buttonText}</Button> : <Button onClick={onNext}>Next</Button>}
      </div>
    </div>
  )
}
