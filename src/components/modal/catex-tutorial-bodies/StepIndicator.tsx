'use client'

import React from 'react'

import { cn } from '@/lib/utils'

interface StepIndicatorProps {
  currentStep: number
  totalSteps: number
}

export default function StepIndicator({ currentStep, totalSteps }: StepIndicatorProps) {
  if (totalSteps <= 1) return null

  return (
    <div className='flex items-center justify-center gap-2'>
      {Array.from({ length: totalSteps }, (_, index) => {
        const stepNumber = index + 1
        const isActive = stepNumber === currentStep
        const isCompleted = stepNumber < currentStep

        return (
          <div
            key={stepNumber}
            className={cn(
              'h-2 w-2 rounded-full transition-colors duration-200',
              isActive && 'bg-primary-600',
              isCompleted && 'bg-primary-400',
              !isActive && !isCompleted && 'bg-neutral-600',
            )}
          />
        )
      })}
    </div>
  )
}
