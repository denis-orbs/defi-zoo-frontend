import { colorThemes } from '@/theme/colors'

import { projects } from './projectConfigs'
import { Themes } from './types'

const defaultTheme = (process.env.NEXT_PUBLIC_DEFAULT_CHAIN_ID as Themes) ?? 'lynex'

declare global {
  // eslint-disable-next-line unused-imports/no-unused-vars
  interface Window {
    theme?: Themes
  }
}

export const getActiveTheme = (): Themes =>
  typeof window === 'undefined' ? defaultTheme : window.theme ?? defaultTheme

export const getActiveProject = () => projects[getActiveTheme()]

export const getActiveColors = () => {
  const theme = getActiveTheme()
  return colorThemes[theme]
}
