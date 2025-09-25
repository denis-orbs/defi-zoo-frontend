'use client'

import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

import { ArrowExternal } from '@/svgs'

export default function Promotions() {
  const promotions = [
    {
      title: 'TACtical Command Centre',
      description: 'The Coalition starts here. Claim your CP, medals, and veSNAP. Coming soon...',
      image: '/projects/snap/promotion1.svg',
      moreLink: '#',
    },
    {
      title: 'Follow on X',
      description: 'To get SNAP updates in a snap',
      image: '/projects/snap/promotion2.svg',
      moreLink: 'https://x.com/SNAPonTAC',
    },
  ]
  return (
    <div className='relative z-40 mx-auto max-w-full overflow-hidden px-10 lg:max-w-[1152px] xl:px-0 '>
      <div className='flex w-full flex-col items-center justify-center py-10'>
        <div className='mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2'>
          {promotions.map((promotion, index) => (
            <Link
              href={promotion.moreLink}
              target='_blank'
              key={`feature-card-${index}`}
              className='rounded-xl bg-neutral-900  hover:bg-neutral-800'
            >
              <div className='flex flex-col gap-3 p-2 lg:flex-row lg:pr-6' style={{ minHeight: '165px' }}>
                <Image
                  src={promotion.image}
                  alt={promotion.title}
                  width={212}
                  height={170}
                  className='w-auto rounded-xl'
                />
                <div className='flex w-full flex-col justify-between gap-4 py-4'>
                  <div className='flex flex-col'>
                    <span className='text-lg font-medium text-white'>{promotion.title}</span>
                    <span className='text-sm text-neutral-200' style={{ opacity: 0.7 }}>
                      {promotion.description}
                    </span>
                  </div>
                  <div className='flex items-center justify-between'>
                    <span className='text-md text-neutral-200' style={{ opacity: 0.7 }}>
                      Learn more
                    </span>

                    <ArrowExternal className='h-3 w-3' />
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
