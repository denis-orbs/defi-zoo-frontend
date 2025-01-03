import { linea } from 'viem/chains'

import { SupportedChainIds } from './chains'
import { colorThemes } from './colors'
import { projectContent } from './content'

const defaultProject = (Number(process.env.NEXT_PUBLIC_DEFAULT_CHAIN_ID) as SupportedChainIds) ?? linea.id

declare global {
  // eslint-disable-next-line unused-imports/no-unused-vars
  interface Window {
    theme?: SupportedChainIds
  }
}

export const getActiveChainId = (): SupportedChainIds => {
  if (typeof window === 'undefined') return defaultProject

  // Get theme class from document root
  const themeClass = Array.from(document.documentElement.classList).find(className => className.startsWith('theme-'))

  // Parse out the chain ID from theme-{chainId}
  const chainId = themeClass ? Number(themeClass.replace('theme-', '')) : defaultProject
  return chainId as SupportedChainIds
}

export const getActiveProject = () => projectContent[getActiveChainId()]

export const getActiveColors = () => colorThemes[getActiveChainId()]
