import { Metadata } from 'next'
import React from 'react'

import { siteConfig } from '@/constant/config'

export const metadata: Metadata = {
  title: 'IDO',
  description: 'Participate in IDO',
  openGraph: {
    title: `IDO | ${siteConfig.title}`,
    description: 'Participate in IDO',
    images: [`${siteConfig.url}/og/ido.png`],
  },
}

interface MiningLayoutProps {
  children: React.ReactNode
}

export default function IdoLayout({ children }: MiningLayoutProps) {
  return (
    <main className='desktop-bg flex min-h-screen flex-col'>
      <section className='layout'>{children}</section>
    </main>
  )
}
