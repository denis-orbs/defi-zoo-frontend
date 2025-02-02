'use client'

import { useEffect } from 'react'

export default function FeedbackButton() {
  useEffect(() => {
    window.$sleek = []
    window.SLEEK_PRODUCT_ID = 60761279

    const script = document.createElement('script')
    script.src = 'https://client.sleekplan.com/sdk/e.js'
    script.async = true
    document.head.appendChild(script)

    return () => {
      // Cleanup on unmount
      document.head.removeChild(script)
    }
  }, []) // Empty dependency array means this runs once on mount

  return null // This component doesn't render anything visible
}
