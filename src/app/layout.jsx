import { GoogleAnalytics } from '@next/third-parties/google'
import { Analytics } from '@vercel/analytics/react'
import { SpeedInsights } from '@vercel/speed-insights/next'
import dynamic from 'next/dynamic'
import { Montserrat } from 'next/font/google'
import { headers } from 'next/headers'
import { cookieToInitialState } from 'wagmi'

import '@/styles/globals.css'
import 'react-datepicker/dist/react-datepicker.css'
import 'react-toastify/dist/ReactToastify.css'

import FeedbackButton from '@/components/feedback'
import { TransactionWatcher } from '@/components/transactionWatcher'
import { getActiveGtag } from '@/config'
import { siteConfig } from '@/constant/config'
import { wagmiConfig } from '@/lib/wagmi'

import { Providers } from '../providers'

const montserrat = Montserrat({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-montserrat',
})

const Header = dynamic(() => import('@/components/common/Header'), { ssr: false })
const PreMiningBanner = dynamic(
  () => import('@/components/common/NotifyBanner').then(mod => ({ default: mod.PreMiningBanner })),
  { ssr: false },
)
const Cookie3Analytics = dynamic(() => import('@/components/analytics/Cookie3Analytics'), { ssr: false })
const AdRollPixel = dynamic(() => import('@/components/adRollPixel'), { ssr: false })
const ChatbotWidget = dynamic(() => import('@/components/ChatbotWidget'), { ssr: false })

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
    images: [`projects/${siteConfig.title?.toLowerCase()}/cover.png`],
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: siteConfig.title,
    description: siteConfig.description,
    images: [`projects/${siteConfig.title?.toLowerCase()}/cover.png`],
  },
}

export default function RootLayout({ children }) {
  const analyticsId = getActiveGtag()
  // Create a function to safely get initial state
  const getInitialState = () => {
    try {
      const headersList = headers()
      return cookieToInitialState(wagmiConfig, headersList.get('cookie'))
    } catch (error) {
      console.error('Error getting initial state:', error)
      // Return undefined if headers() fails
      return undefined
    }
  }

  // Try to get initial state, but handle errors gracefully
  const initialState = getInitialState()

  return (
    <html lang='en' className={`${montserrat.variable} theme-${process.env.NEXT_PUBLIC_DEFAULT_CHAIN_ID}`}>
      <head />
      <body suppressHydrationWarning className={montserrat.className}>
        {siteConfig.adroll && <AdRollPixel advId={siteConfig.adroll.adv_id} pixId={siteConfig.adroll.pix_id} />}
        <Providers initialState={initialState}>
          <PreMiningBanner />
          <Header />
          {children}
          <TransactionWatcher />
          <SpeedInsights />
          <FeedbackButton />
          <Cookie3Analytics />
          <ChatbotWidget />
        </Providers>
        <Analytics />
        <div id='widget-dom-id' />
      </body>
      <GoogleAnalytics gaId={analyticsId} />
    </html>
  )
}
