'use client'

import React from 'react'

import Box from '@/components/box'

import HomeImage from '../../Common/HomeImage'

export default function FeaturesV2() {
  const features = [
    {
      title: 'Better Prices that Snap',
      description: 'Smart routing and deep liquidity deliver tighter spreads and lower slippage on every trade.',
      icon: '/images/home/featuresv2/dollar.svg',
    },
    {
      title: 'Snap Insights',
      description: 'Live pool metrics, rewards, and fee flows give LPs and voters clear data for quick decisions.',
      icon: '/images/home/featuresv2/dollar.svg',
    },
    {
      title: 'Liquidity on Tap',
      description: 'Configurable gauges and incentives let each TAC project shape its own liquidity growth.',
      icon: '/images/home/featuresv2/dollar.svg',
    },
    {
      title: 'Snap-Safe Design',
      description: 'Open-source contracts, time locks, and permissionless access safeguard every swap and reward.',
      icon: '/images/home/featuresv2/secure.svg',
    },
    {
      title: 'Rewards that Snap Back',
      description:
        'Weekly votes redirect rewards to the busiest pools, compounding liquidity where demand is strongest.',
      icon: '/images/home/featuresv2/config.svg',
    },
    {
      title: 'Snap Support',
      description:
        'Docs, tooling, and direct help guide protocols in growing liquidity and running effective campaigns.',
      icon: '/images/home/featuresv2/dollar.svg',
    },
  ]
  return (
    <div className='relative z-40 mx-auto max-w-full overflow-hidden px-10 lg:max-w-[1152px] xl:px-0 '>
      <div className='home-features-container flex w-full flex-col items-center justify-center pb-20 pt-20 lg:pt-36'>
        <div className='flex flex-col items-center justify-center gap-6'>
          <h1 className='flex text-center text-4xl font-medium lg:text-5xl'>Why Snap with Us?</h1>
          <span className='text-center text-[18px] text-neutral-200 md:text-[16px]' style={{ opacity: 0.7 }}>
            Built to boost TAC liquidity growth & ecosystem.
          </span>
        </div>
        <div className='mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
          {features.map((feature, index) => (
            <Box className='flex flex-col gap-3' key={`feature-card-${index}`}>
              <div
                className='flex h-14 w-14 flex-col items-center justify-center rounded-lg'
                style={{ background: 'linear-gradient(140deg,rgba(5, 205, 222, 0.2) 0%, rgba(5, 205, 222, 0.05) 25%)' }}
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
  )
}
