'use client'

import { createContext, useContext, useEffect, useMemo, useState } from 'react'

import { projects } from '@/theme/projectConfigs'
import { ProjectConfig, THEME_VALUES, Themes } from '@/theme/types'

interface ThemeContextType {
  theme: Themes
  setTheme: (_: Themes) => void
  currentProject: ProjectConfig
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Themes>('lynex')

  useEffect(() => {
    document.documentElement.classList.remove(...THEME_VALUES)
    document.documentElement.classList.add(theme)
  }, [theme])

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      currentProject: projects[theme],
    }),
    [theme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider')
  }
  return context
}
