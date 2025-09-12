'use client'

import React from 'react'

import Box from '@/components/box'

import HomeImage from '../../Common/HomeImage'

export default function FeaturesV2() {
  const features = [
    {
      title: 'Better Prices',
      description: 'Smart order routing and deep liquidity deliver tighter spreads and lower slippage on every trade.',
      icon: '/images/home/featuresv2/dollar.svg',
    },
    {
      title: 'Real-Time Insights',
      description: 'Live pool metrics, emissions, and fee flows to guide LP, gauge, and voting decisions.',
      icon: '/images/home/featuresv2/dollar.svg',
    },
    {
      title: 'Flexible Liquidity',
      description: 'Configurable gauges, incentives, and fee sharing tailored to each TAC project’s lifecycle.',
      icon: '/images/home/featuresv2/dollar.svg',
    },
    {
      title: 'Secure by Design',
      description: 'Open-source contracts, timelocks, and permissionless access safeguard swaps and incentives.',
      icon: '/images/home/featuresv2/secure.svg',
    },
    {
      title: 'Self-Optimizing Incentives',
      description:
        've(3,3) dynamics reallocate emissions toward active pools, compounding depth where demand is highest.',
      icon: '/images/home/featuresv2/config.svg',
    },
    {
      title: 'Partner-Level Support',
      description: 'Docs, tooling, and hands-on help for listings, gauges, and growth experiments.',
      icon: '/images/home/featuresv2/dollar.svg',
    },
  ]
  return (
    <div className='home-features-container flex w-full flex-col items-center justify-center pt-20 lg:pt-36'>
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
  )
}
