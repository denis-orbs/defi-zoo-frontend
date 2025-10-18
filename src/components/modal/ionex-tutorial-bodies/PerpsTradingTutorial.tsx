'use client'

import React from 'react'

import { SecondaryButton, TextButton } from '@/components/buttons/Button'
import { ArrowExternal } from '@/svgs'

interface PerpsTradingTutorialProps {
  onFinish: () => void
  onBackToStart: () => void
}

export default function PerpsTradingTutorial({ onFinish, onBackToStart }: PerpsTradingTutorialProps) {
  return (
    <div className='flex flex-col gap-6'>
      {/* Header */}
      <div className='flex w-fit flex-col items-start justify-start  px-6 pt-4'>
        <TextButton onClick={onBackToStart} className='px-0 py-1 text-xs hover:bg-transparent focus:border-none'>
          ← Back to start
        </TextButton>
        <h2 className='flex-1 text-center text-xl font-semibold text-neutral-50'>Trade Perpetuals</h2>
        <p className='text-sm text-neutral-200'>
          Access on-chain perpetual futures with deep aggregated liquidity, institutional-grade, and self-custody,
          powered by Orbs Perpetual Hub.
        </p>
      </div>

      {/* Content */}
      <div className='flex flex-col gap-4 px-6'>
        <div className='flex flex-col gap-1'>
          <p className='font-semibold text-neutral-50'>What you can do:</p>
          <ul className='list-disc pl-5 text-sm text-neutral-200'>
            <li>Open long and short positions with leverage</li>
            <li>Manage margin, funding rates, and liquidations directly on-chain</li>
            <li>Track PnL and manage positions in real time</li>
            <li>Enjoy CeFi-grade execution without sacrificing decentralization</li>
          </ul>
        </div>
        <div className='flex flex-col gap-1'>
          <p className='font-semibold text-neutral-50'>How You Earn:</p>
          <ul className='list-disc pl-5 text-sm text-neutral-200'>
            <li>Earn Ionex Points for every trade</li>
          </ul>
        </div>
      </div>

      {/* Footer */}
      <div className='flex flex-col items-center gap-4 px-6 pb-6'>
        <SecondaryButton
          className='p-2 text-sm hover:underline'
          onClick={onFinish}
          trailingIcon={<ArrowExternal className='h-2 w-2' />}
          externalLink
          externalLinkUrl='https://pro.ionex.trade'
        >
          Start Trading
        </SecondaryButton>
      </div>
    </div>
  )
}
