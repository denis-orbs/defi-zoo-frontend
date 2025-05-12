import { Address } from 'viem'
import { linea } from 'viem/chains'

import { SupportedChainIds } from './chains'
import { colorThemes } from './colors'
import { projectContent } from './content'

const defaultProject = (Number(process.env.NEXT_PUBLIC_DEFAULT_CHAIN_ID) as SupportedChainIds) ?? linea.id

export const DEXSCREENER_ENDPOINT = 'https://api.dexscreener.com/latest/dex/tokens/'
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

export function createChainAddressMap<T extends { address: Address }>(
  tokenMap: Record<string | number, T>,
): Record<SupportedChainIds, Address> {
  return Object.fromEntries(Object.entries(tokenMap).map(([chainId, token]) => [chainId, token.address])) as Record<
    SupportedChainIds,
    Address
  >
}

export const getActiveProject = () => projectContent[getActiveChainId()]

export const getActiveColors = () => colorThemes[getActiveChainId()]

export const getActiveGtag = () => projectContent[getActiveChainId()].socials.gtag

export const isDefiZoo = process.env.NEXT_PUBLIC_DEFI_ZOO === 'true'
export const isProduction = process.env.NEXT_PUBLIC_PRODUCTION === 'true'
export const defaultChainId = Number(process.env.NEXT_PUBLIC_DEFAULT_CHAIN_ID) as SupportedChainIds
