import React, { Suspense } from 'react'

import Footer from '@/components/common/Footer'

import Loading from '../loading'

export const metadata = {
  title: 'Swap',
  description: 'Swap Description',
}

export default function SwapLayout({ children }) {
  return (
    <>
      <main className='relative flex min-h-[calc(100vh-160px)] flex-col lg:min-h-screen'>
        <section>
          <div className='swap-bg fixed left-0 right-0 mx-auto' />
          <div className='layout'>
            <Suspense fallback={<Loading />}>{children}</Suspense>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
