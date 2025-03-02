import { GoogleAnalytics } from '@next/third-parties/google'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/next'
import dynamic from 'next/dynamic'
import { Montserrat } from 'next/font/google'
import { headers } from 'next/headers'
import React, { Suspense } from 'react'
import { cookieToInitialState } from 'wagmi'

import '@/styles/globals.css'
import 'react-datepicker/dist/react-datepicker.css'
import 'react-toastify/dist/ReactToastify.css'
import '@rainbow-me/rainbowkit/styles.css'

import FeedbackButton from '@/components/feedback'
import { TransactionWatcher } from '@/components/transactionWatcher'
import { getActiveGtag } from '@/config'
import { siteConfig } from '@/constant/config'
import { wagmiConfig } from '@/lib/wagmi'

import Loading from './loading'
import { Providers } from '../providers'

const montserrat = Montserrat({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-montserrat',
})

const Header = dynamic(() => import('@/components/common/Header'), { ssr: false })

export const metadata = {
  // metadataBase: new URL(siteConfig.url),
  title: {
    default: `Home | ${siteConfig.title}`,
    template: `%s | ${siteConfig.title}`,
  },
  description: siteConfig.description,
  robots: { index: true, follow: true },
  icons: {
    icon: siteConfig.branding.favicon,
    shortcut: siteConfig.branding.favicon,
    apple: siteConfig.branding.favicon,
  },
  manifest: siteConfig.branding.manifest,
  openGraph: {
    // url: siteConfig.url,
    title: siteConfig.title,
    description: siteConfig.description,
    siteName: siteConfig.title,
    images: [`${siteConfig.title}/cover.png`],
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: siteConfig.title,
    description: siteConfig.description,
    images: [`${siteConfig.title}/cover.png`],
  },
}

const initialState = cookieToInitialState(wagmiConfig, headers().get('cookie'))

export default function RootLayout({ children }) {
  const analyticsId = getActiveGtag()
  return (
    <html lang='en' className={`${montserrat.variable} theme-${process.env.NEXT_PUBLIC_DEFAULT_CHAIN_ID}`}>
      <head />
      <body suppressHydrationWarning className={montserrat.className}>
        <Providers initialState={initialState}>
          <Header />
          <Suspense fallback={<Loading />}>{children}</Suspense>
          <TransactionWatcher />
          <SpeedInsights />
          <FeedbackButton />
        </Providers>
        <Analytics />
        <div id='widget-dom-id' />
      </body>
      <GoogleAnalytics gaId={analyticsId} />
    </html>
  )
}
