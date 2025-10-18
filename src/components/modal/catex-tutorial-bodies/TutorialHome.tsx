'use client'

import React from 'react'

import { PrimaryButton, SecondaryButton } from '@/components/buttons/Button'

interface TutorialHomeProps {
  onSelectTutorial: (tutorial: string) => void
}

export default function TutorialHome({ onSelectTutorial }: TutorialHomeProps) {
  return (
    <div className='flex flex-col gap-4 p-6'>
      <div className='mb-4 flex flex-col items-start gap-2'>
        <h2 className='mb-4 text-xl font-semibold text-neutral-50'>What is Catex?</h2>
        <h3 className='text-base font-semibold text-neutral-50'>Catex is the Liquidity MetaLayer on Unichain</h3>
        <p className='text-xs text-neutral-200 lg:text-sm'>
          Powered by Uniswap V4, Catex brings together concentrated liquidity, automated yield strategies, and a dynamic
          ve-token model to deliver efficient, sustainable DeFi.
        </p>
      </div>
      <p className='text-base font-semibold text-neutral-50'>Pick a topic, start learning:</p>

      <div className='grid grid-cols-2 gap-4'>
        <SecondaryButton onClick={() => onSelectTutorial('provideLiquidity')} className='p-2 text-sm'>
          Provide Liquidity
        </SecondaryButton>
        <SecondaryButton onClick={() => onSelectTutorial('lockAndVote')} className='p-2 text-sm'>
          Lock & Vote
        </SecondaryButton>
        <SecondaryButton onClick={() => onSelectTutorial('swapping')} className='p-2 text-sm'>
          Swapping
        </SecondaryButton>
        <SecondaryButton onClick={() => onSelectTutorial('earnOptions')} className='p-2 text-sm'>
          Earn Options
        </SecondaryButton>
      </div>

      <div className='flex flex-col items-center gap-4'>
        <span className='text-sm font-semibold text-neutral-50'>OR</span>
        <PrimaryButton onClick={() => onSelectTutorial('introduction')} className='p-2 text-sm'>
          Explore the basics
        </PrimaryButton>
      </div>
    </div>
  )
}
