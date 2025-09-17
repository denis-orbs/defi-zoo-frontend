'use client'

import Image from 'next/image'
import Link from 'next/link'
import React from 'react'

import { ArrowExternal } from '@/svgs'

export default function Promotions() {
  const promotions = [
    {
      title: 'Roar To Earn X',
      description: 'Our last published Template lorem ipsum dolor sit amet consecteru',
      image: '/projects/snap/promotion1.png',
      moreLink: '',
    },
    {
      title: 'Promo 2',
      description: 'Our last published Template lorem ipsum dolor sit amet consecteru',
      image: '/projects/snap/promotion2.png',
      moreLink: '',
    },
  ]
  return (
    <div className='relative z-40 mx-auto max-w-full overflow-hidden px-10 lg:max-w-[1152px] xl:px-0 '>
      <div className='flex w-full flex-col items-center justify-center py-10'>
        <div className='mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2'>
          {promotions.map((promotion, index) => (
            <div
              className='flex flex-col gap-3 rounded-xl bg-neutral-900 p-2 lg:flex-row lg:pr-6'
              key={`feature-card-${index}`}
              style={{ minHeight: '165px' }}
            >
              <Image
                src={promotion.image}
                alt={promotion.title}
                width={212}
                height={160}
                className='w-auto rounded-xl'
              />
              <div className='flex flex-col justify-center gap-4'>
                <div className='flex flex-col'>
                  <span className='text-2xl font-medium text-white'>{promotion.title}</span>
                  <span className='text-md text-neutral-200' style={{ opacity: 0.7 }}>
                    {promotion.description}
                  </span>
                </div>
                <div className='flex items-center justify-between'>
                  <span className='text-md text-neutral-200' style={{ opacity: 0.7 }}>
                    See more
                  </span>
                  <Link href='https://beta.snap.club/'>
                    <ArrowExternal className='h-3 w-3' />{' '}
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
