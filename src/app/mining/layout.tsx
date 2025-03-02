import { Metadata } from 'next'
import React from 'react'

import { siteConfig } from '@/constant/config'

export const metadata: Metadata = {
  title: 'Mining',
  description: 'Participate in liquidity mining and earn rewards',
  openGraph: {
    title: `Mining | ${siteConfig.title}`,
    description: 'Participate in liquidity mining and earn rewards',
    images: [`${siteConfig.url}/og/mining.png`],
  },
}

interface MiningLayoutProps {
  children: React.ReactNode
}

export default function MiningLayout({ children }: MiningLayoutProps) {
  return (
    <main className='desktop-bg flex min-h-screen flex-col'>
      <section className='layout'>{children}</section>
    </main>
  )
}
