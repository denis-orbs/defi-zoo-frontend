'use client'

import Image from 'next/image'
import { useRouter } from 'next/navigation'
import React from 'react'

import { TrailingButton } from '@/components/buttons/Button'
import { Paragraph } from '@/components/typography'
import { useProject } from '@/context/ProjectProvider'
import { SwapIcon } from '@/modules/Home/Stats/Features/IntroductionIllustration/SwapIcon'
import { ChevronDownIcon } from '@/svgs'

export default function Introducing() {
  const { currentProject, currentColors } = useProject()
  const { push } = useRouter()
  return (
    <div className='relative z-40 mx-auto max-w-full overflow-hidden px-10 lg:max-w-[1152px] xl:px-0 '>
      <div className='flex w-full flex-col items-center justify-center gap-6 py-10'>
        <div className='flex flex-col items-center justify-center gap-3'>
          <span className='text-gradient text-4xl font-medium'>Introducing {currentProject.title}</span>
          <span className='text-xs lg:text-sm ' style={{ color: '#CCCCCC' }}>
            {currentProject.homeContent.introducing?.tagline ||
              `${currentProject.title} is the ${currentProject.chain.name} MetaDEX built for speed and fairness.`}
          </span>
        </div>
        <div className='mt-10 grid grid-cols-1 gap-3 lg:grid-cols-2'>
          <div className='flex flex-col gap-3'>
            <div className='flex flex-col gap-3 rounded-xl bg-neutral-900 px-5 py-3' style={{ minHeight: '310px' }}>
              <span className='text-lg font-medium lg:text-xl '>
                {currentProject.homeContent.introducing?.cardRouting?.title || 'Smart routing'}
              </span>
              <span className='text-xs lg:text-sm ' style={{ color: '#CCCCCC' }}>
                {currentProject.homeContent.introducing?.cardRouting?.description ||
                  'Smart routing finds the best path across pools, so you trade with lower slippage and tighter prices. With deep liquidity and a simple in-wallet flow, you get better swaps every time.'}
              </span>
              <div className='relative flex flex-col space-y-1.5'>
                <div className='flex items-center justify-between rounded-xl bg-neutral-950 p-4 md:rounded-2xl'>
                  <div>
                    <Paragraph className='block text-base font-semibold tracking-[-4%] text-white md:text-2xl'>
                      {currentProject.homeContent.introducing?.cardRouting?.token0Balance || 100}
                    </Paragraph>
                    <Paragraph className='block text-[9px] tracking-[-4%] text-white/35 md:text-sm'>
                      ${currentProject.homeContent.introducing?.cardRouting?.totalUsd || '319.58'}
                    </Paragraph>
                  </div>
                  <div className='flex flex-col items-end gap-1'>
                    <div className='flex w-fit items-center gap-2 rounded-full bg-neutral-700 p-1 pr-1.5 md:p-2 md:pr-3'>
                      <div className='flex items-center gap-1'>
                        <Image
                          src={currentProject.nativeToken.logoURI}
                          alt={currentProject.nativeToken.symbol}
                          width={20}
                          height={20}
                          className='h-4 w-4 md:h-5 md:w-5'
                        />
                        <Paragraph className='text-xs font-semibold tracking-[-4%] md:text-base'>
                          {currentProject.nativeToken.symbol}
                        </Paragraph>
                      </div>
                      <ChevronDownIcon className='h-4 w-4' />
                    </div>
                  </div>
                </div>
                <div className='pointer-events-none absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2'>
                  <div
                    id='introduction-swap-icon-glow'
                    className='absolute -right-1 top-8 h-6 w-20 rounded-full opacity-50 blur-2xl md:h-12 md:w-24'
                    style={{
                      background: `linear-gradient(90deg, ${currentColors.primary[500]} 0%, ${currentColors.primary[600]} 100%)`,
                    }}
                  />
                  <SwapIcon />
                </div>
                <div className='flex items-center justify-between rounded-xl bg-neutral-950 p-4 md:rounded-2xl'>
                  <div>
                    <Paragraph className='block text-base font-semibold tracking-[-4%] text-white md:text-2xl'>
                      {currentProject.homeContent.introducing?.cardRouting?.token1Balance || 0.1392}
                    </Paragraph>
                    <Paragraph className='block text-[9px] tracking-[-4%] text-white/35 md:text-sm'>
                      ${currentProject.homeContent.introducing?.cardRouting?.totalUsd || '319.58'}
                    </Paragraph>
                  </div>
                  <div className='flex flex-col items-end gap-1'>
                    <div className='flex w-fit items-center gap-2 rounded-full bg-neutral-700 p-1 pr-1.5 md:p-2 md:pr-3'>
                      <div className='flex items-center gap-1'>
                        <Image
                          src={currentProject.token.logoURI}
                          alt={currentProject.token.symbol}
                          width={20}
                          height={20}
                          className='h-4 w-4 md:h-5 md:w-5'
                        />
                        <Paragraph className='text-xs font-semibold tracking-[-4%] md:text-base'>
                          {currentProject.token.symbol}
                        </Paragraph>
                      </div>
                      <ChevronDownIcon className='h-4 w-4' />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className='flex min-h-[170px] items-center gap-3 rounded-xl bg-neutral-900 p-0 px-5'>
              <Image
                src={`/projects/${currentProject.title.toLowerCase()}/visual.svg`}
                alt='Visual'
                width={115}
                height={259}
                className='h-full w-[80px] flex-shrink-0 md:w-[115px]'
              />
              <div className='flex flex-col gap-3'>
                <span className='text-lg font-medium lg:text-xl'>
                  {currentProject.homeContent.introducing?.cardVoting?.title || 'Set it once. We vote every epoch'}
                </span>
                <span className='text-xs text-[#CCCCCC] lg:text-sm'>
                  {currentProject.homeContent.introducing?.cardVoting?.description ||
                    'Delegate your veNFT and choose rules: by pool, or manager. Override anytime with a manual vote.'}
                </span>
              </div>
            </div>
          </div>
          <div className='flex flex-col gap-3'>
            <div className='flex items-center gap-3 rounded-xl bg-neutral-900 p-0 px-5' style={{ minHeight: '170px' }}>
              <div
                style={{
                  width: '300px',
                  height: '100%',
                  backgroundImage: `url(/projects/${currentProject.title.toLowerCase()}/container.svg)`,
                  backgroundSize: 'auto',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat',
                }}
              />
              <div className='flex flex-col gap-3'>
                <span className='text-lg font-medium lg:text-xl '>
                  {currentProject.homeContent.introducing?.cardEarn?.title || 'Earn while you chill'}
                </span>
                <span className='text-xs lg:text-sm ' style={{ color: '#CCCCCC' }}>
                  {currentProject.homeContent.introducing?.cardEarn?.description ||
                    'Deposit LP to earn emissions. Turn on Auto-Lock to roll rewards back into your NFT—no extra clicks.'}
                </span>
              </div>
            </div>
            <div className='flex flex-col gap-3 rounded-xl bg-neutral-900 px-5 py-3' style={{ minHeight: '310px' }}>
              <div className='flex flex-col items-center justify-start gap-3'>
                <span>Price Range</span>
                <div
                  style={{
                    width: '100%',
                    height: '100px',
                    backgroundImage: `url(/projects/${currentProject.title.toLowerCase()}/range.svg)`,
                    backgroundSize: 'auto',
                    backgroundPosition: 'center',
                    backgroundRepeat: 'no-repeat',
                  }}
                />
              </div>
              <span className='text-lg font-medium lg:text-xl '>
                {currentProject.homeContent.introducing?.cardRange?.title || 'Ranges without the headache'}
              </span>
              <span className='text-xs lg:text-sm ' style={{ color: '#CCCCCC' }}>
                {currentProject.homeContent.introducing?.cardRange?.description ||
                  'Create/adjust ranges with a visual picker, use presets or choose a liquidity manager for auto-rebalances.'}
              </span>
            </div>
          </div>
        </div>
        <TrailingButton
          className='z-30 mt-8 rounded-full lg:mt-10'
          onClick={() => push(currentProject.homeContent.introducing?.ctaLink ?? '/swap')}
        >
          {currentProject.homeContent.introducing?.ctaButton || 'Trade Now'}
        </TrailingButton>
      </div>
    </div>
  )
}
