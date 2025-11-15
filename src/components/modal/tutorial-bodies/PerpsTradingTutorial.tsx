'use client'

import React from 'react'

import { SecondaryButton, TextButton } from '@/components/buttons/Button'
import { TutorialContent } from '@/config/content'
import { ArrowExternal } from '@/svgs'

interface PerpsTradingTutorialProps {
  content: TutorialContent
  onFinish: () => void
  onBackToStart: () => void
}

export default function PerpsTradingTutorial({ content, onFinish, onBackToStart }: PerpsTradingTutorialProps) {
  return (
    <div className='flex flex-col gap-6'>
      {/* Header */}
      <div className='flex w-fit flex-col items-start justify-start  px-6 pt-4'>
        <TextButton onClick={onBackToStart} className='px-0 py-1 text-xs hover:bg-transparent focus:border-none'>
          ← Back to start
        </TextButton>
        <h2 className='flex-1 text-center text-xl font-semibold text-neutral-50'>{content.title}</h2>
        {content.description && <p className='text-sm text-neutral-200'>{content.description}</p>}
      </div>

      {/* Content */}
      <div className='flex flex-col gap-4 px-6'>
        {content.content?.sections?.map((section, index) => (
          <div key={index} className='flex flex-col gap-1'>
            {section.title && <p className='font-semibold text-neutral-50'>{section.title}</p>}
            {section.items && (
              <ul className='list-disc pl-5 text-sm text-neutral-200'>
                {section.items.map((item, itemIndex) => (
                  <li key={itemIndex}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className='flex flex-col items-center gap-4 px-6 pb-6'>
        {content.externalLinkUrl ? (
          <SecondaryButton
            className='p-2 text-sm hover:underline'
            onClick={onFinish}
            trailingIcon={<ArrowExternal className='h-2 w-2' />}
            externalLink
            externalLinkUrl={content.externalLinkUrl}
          >
            {content.buttonText}
          </SecondaryButton>
        ) : (
          <SecondaryButton className='p-2 text-sm' onClick={onFinish}>
            {content.buttonText}
          </SecondaryButton>
        )}
      </div>
    </div>
  )
}
