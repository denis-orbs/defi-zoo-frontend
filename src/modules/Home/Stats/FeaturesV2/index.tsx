'use client'

import React from 'react'

import Box from '@/components/box'
import { useProject } from '@/context/ProjectProvider'

import HomeImage from '../../Common/HomeImage'

export default function FeaturesV2() {
  const { currentProject } = useProject()
  const { title, description, features } = currentProject.homeContent.featuresV2
  return (
    <div className='relative z-40 mx-auto max-w-full overflow-hidden px-0 lg:max-w-[1152px] '>
      <div className='home-features-container flex w-full flex-col items-center justify-center px-10 pb-20 pt-20 lg:pt-36'>
        <div className='flex flex-col items-center justify-center gap-6'>
          <h1 className='flex text-center text-4xl font-medium lg:text-5xl'>{title}</h1>
          <span className='text-center text-[18px] text-neutral-200 md:text-[16px]' style={{ opacity: 0.7 }}>
            {description}
          </span>
        </div>
        <div className='mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3'>
          {features.map((feature, index) => (
            <Box
              className='flex flex-col gap-3'
              key={`feature-card-${index}`}
              style={{ backgroundImage: `url(${feature.bg})` }}
            >
              <div
                className='flex h-14 w-14 flex-col items-center justify-center rounded-lg'
                style={{ background: 'rgba(255, 255, 255, 0.05)' }}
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
