import React, { Suspense } from 'react'

import Footer from '@/components/common/Footer'

import Loading from '../loading'

export const metadata = {
  title: 'Claim',
  description: 'Claim Description',
}

export default function ClaimLayout({ children }) {
  return (
    <>
      <main className='desktop-bg flex min-h-screen flex-col'>
        <section className='layout-container mt-14 lg:mt-[128px]'>
          <Suspense fallback={<Loading />}>{children}</Suspense>
        </section>
      </main>
      <Footer />
    </>
  )
}
