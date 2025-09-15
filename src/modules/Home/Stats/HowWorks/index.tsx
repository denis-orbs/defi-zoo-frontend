'use client'

import React from 'react'

import Box from '@/components/box'

import HomeImage from '../../Common/HomeImage'

export default function HowWorks() {
  const features = [
    {
      title: 'Native Liquidity Oversight',
      description:
        'SNAP aggregates multiple liquidity managers to optimize capital usage. Every pool is managed to balance fees vs. risk, reducing inefficiencies.',
      icon: '/images/home/featuresv2/dollar.svg',
    },
    {
      title: 'Reward-Directed Participation',
      description:
        'SNAP token holders vote weekly to direct reward allocation to pools with real activity, ensuring incentives align with what users value.',
      icon: '/images/home/featuresv2/dollar.svg',
    },
    {
      title: 'Price Efficiency & Depth',
      description:
        'Deeper liquidity reduces slippage and keeps pricing stable across pairs, allowing trades of any size to execute closer to fair market value.',
      icon: '/images/home/featuresv2/dollar.svg',
    },
  ]
  return (
    <div className='home-how-works-container'>
      <div
        className='relative z-40 mx-auto max-w-full overflow-hidden px-10 lg:max-w-[1152px]'
        style={{ paddingTop: '120px' }}
      >
        <div className='home-features-container flex w-full flex-col items-center justify-center pt-20 lg:pt-36'>
          <div className='flex flex-col items-center justify-center gap-6'>
            <h1 className='flex text-center text-4xl font-medium lg:text-5xl'>How SNAP Works</h1>
            <span className='text-center text-[18px] text-neutral-200 md:text-[16px]' style={{ opacity: 0.7 }}>
              A community-built liquidity layer for TAC.
            </span>
          </div>
          <div
            className='mt-10 flex flex-col items-center justify-center gap-6 rounded-lg py-4'
            style={{
              background: 'radial-gradient(96% 96% at 50% 7.5%, rgba(18, 20, 38, 0.5) 0%, rgba(0, 0, 0, 0.1) 100%)',
            }}
          >
            <span className='text-center text-[18px] text-neutral-200 md:text-[16px]' style={{ opacity: 0.7 }}>
              Projects, traders, and LPs meet in deep TAC pools. Trading fees go to LPs and voters. Each week, SNAP
              holders lock and vote to direct new rewards toward active pools. More rewards attract more liquidity,
              which brings better prices and more volume.
            </span>
            <span
              className='text-center text-[18px] font-semibold text-neutral-200 md:text-[16px]'
              style={{ opacity: 0.7 }}
            >
              Simple flywheel, powerful results.
            </span>
          </div>
          <div className='mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
            {features.map((feature, index) => (
              <Box className='flex flex-col gap-3' key={`feature-card-${index}`}>
                <div
                  className='flex h-14 w-14 flex-col items-center justify-center rounded-lg'
                  style={{
                    background: 'linear-gradient(140deg,rgba(5, 205, 222, 0.2) 0%, rgba(5, 205, 222, 0.05) 25%)',
                  }}
                >
                  <HomeImage className='w-fit' alt='icon' src={feature.icon} />
                </div>
                <span className='text-2xl font-medium text-white'>{feature.title}</span>
                <span className='text-md text-neutral-200' style={{ opacity: 0.7 }}>
                  {feature.description}
                </span>
              </Box>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
