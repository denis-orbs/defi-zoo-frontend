'use client'

import React from 'react'

import { useProject } from '@/context/ProjectProvider'
import { TokenomicsIllustration } from '@/modules/Home/Ecosystem/FutureOfTrading/TokenomicsIllustration'

export default function HowWorks() {
  const { currentColors } = useProject()
  return (
    <div className='relative z-40 mx-auto max-w-full overflow-hidden px-10 lg:max-w-[1152px]'>
      <div className='flex w-full flex-col items-center justify-center pt-20 lg:pt-36'>
        <div className='flex flex-col items-center justify-center gap-6'>
          <h1 className='flex text-center text-4xl font-medium lg:text-5xl'>How SNAP Works</h1>
          <span className='text-center text-[18px] text-neutral-200 md:text-[16px]' style={{ opacity: 0.7 }}>
            A community-built liquidity layer for TAC.
          </span>
        </div>
        <div className='mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2'>
          <div className='flex flex-col justify-center gap-3 align-top'>
            <span className='text-2xl font-medium'>The SNAP Flywheel</span>
            <span className='text-[18px] text-neutral-200 md:text-[16px]' style={{ opacity: 0.7 }}>
              Projects, traders, and LPs meet in deep TAC pools. Trading fees go to LPs and voters. Each week, SNAP
              holders lock and vote to direct new rewards toward active pools. More rewards attract more liquidity,
              which brings better prices and more volume.
            </span>
            <span className='text-[18px] text-neutral-200 md:text-[16px]' style={{ opacity: 0.7 }}>
              Simple flywheel, powerful results.
            </span>
          </div>
          <div className='relative mt-7 flex h-full w-full max-w-[652px] items-center justify-center xl:mt-0'>
            <div className='relative z-10 rounded-2xl py-8 xl:p-10'>
              <div className='relative z-10 flex flex-col items-center justify-center px-6 xl:px-0'>
                <TokenomicsIllustration
                  colorCard={currentColors.neutral[900]}
                  icons={{
                    holders: '/svgs/holders.svg',
                    lps: '/svgs/lps.svg',
                    traders: '/svgs/traders.svg',
                    protocols: '/svgs/protocols.svg',
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
