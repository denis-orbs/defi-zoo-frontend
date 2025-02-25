import React, { Suspense } from 'react'

import Loading from '../loading'

export const metadata = {
  title: 'Bridge',
  description: 'Bridge Description',
}

export default function BridgeLayout({ children }) {
  return (
    <main className='relative flex min-h-screen flex-col'>
      <section>
        <div className='swap-bg fixed left-0 right-0 mx-auto' />
        <div className='layout'>
          <Suspense fallback={<Loading />}>{children}</Suspense>
        </div>
      </section>
    </main>
  )
}
