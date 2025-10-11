import Image from 'next/image'
import React, { Suspense } from 'react'

import PointsNavigation from '@/app/points/PointsNavigation'
import Footer from '@/components/common/Footer'

import Loading from '../loading'

export const metadata = {
  title: 'Points',
  description: 'Points Leaderboards and Rewards',
}

export default function PointsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Image
        src='/projects/ionex/points-bg.svg'
        alt='Points'
        width={1600}
        height={1600}
        className='absolute left-0 top-0 -z-10 h-full w-full'
      />
      <main className='desktop-bg flex min-h-screen flex-col'>
        <section className='layout-container mt-[92px] lg:mt-[108px]'>
          <div className='mb-4 flex flex-col'>
            <PointsNavigation />
          </div>
          <Suspense fallback={<Loading />}>{children}</Suspense>
        </section>
      </main>
      <Footer />
    </>
  )
}
