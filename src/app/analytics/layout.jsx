import React, { Suspense } from 'react'

import Footer from '@/components/common/Footer'

import Loading from '../loading'

export const metadata = {
  title: 'Analytics',
  description: 'Analytics Description',
}

export default function AnalyticsLayout({ children }) {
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
