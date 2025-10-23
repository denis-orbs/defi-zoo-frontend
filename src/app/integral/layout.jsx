import React, { Suspense } from 'react'

import Footer from '@/components/common/Footer'

import Loading from '../loading'

export const metadata = {
  title: 'Integral Pools',
  description: 'Integral Pools Description',
}

export default function IntegralPoolsLayout({ children }) {
  return (
    <>
      <main className='desktop-bg flex min-h-screen flex-col'>
        <section className='layout'>
          <Suspense fallback={<Loading />}>{children}</Suspense>
        </section>
      </main>
      <Footer />
    </>
  )
}
