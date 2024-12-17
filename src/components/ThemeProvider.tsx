'use client'

import { useEffect } from 'react'

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Set initial theme
    document.documentElement.classList.add('lynex')
  }, [])

  return <>{children}</>
}
