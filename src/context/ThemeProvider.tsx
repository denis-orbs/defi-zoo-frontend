'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

import { colorThemes } from '@/theme/colors'
import { projects } from '@/theme/projectConfigs'
import { ProjectConfig, THEME_VALUES, ThemeColors, Themes } from '@/theme/types'
import { getActiveTheme } from '@/theme/utils'

interface ThemeContextType {
  theme: Themes
  setTheme: (_: Themes) => void
  // Current colors should only be used when you cant update the color of an element with tailwind.
  currentColors: ThemeColors
  currentProject: ProjectConfig
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Themes>(getActiveTheme())

  // Keeping here just in case we want to add storage for theme
  const setTheme = useCallback((newTheme: Themes) => {
    setThemeState(newTheme)
  }, [])

  useEffect(() => {
    document.documentElement.classList.remove(...THEME_VALUES)
    document.documentElement.classList.add(theme)
  }, [theme])

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      currentColors: colorThemes[theme],
      currentProject: projects[theme],
    }),
    [theme, setTheme],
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
