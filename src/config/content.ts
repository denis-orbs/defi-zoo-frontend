import { linea, zircuit } from 'viem/chains'

import { Asset } from '@/state/assets/types'

import { SupportedChainIds } from './chains'
import {
  NATIVE_CURRENCY,
  PROTOCOL_BRIBE_TOKEN,
  PROTOCOL_OPTIONS_TOKEN,
  PROTOCOL_TOKEN,
  PROTOCOL_VE_NFT,
} from './tokens'

interface ProjectSocials {
  twitter: string
  discord: string
  telegram: string
  medium: string
  legalDisclaimer: string
}

export interface ProjectConfig {
  title: string
  dexscreener: string
  nativeToken: Asset
  token: Asset
  veNft: Asset
  oToken: Asset
  bToken: Asset
  branding: {
    tokenLogo: string
    appUrl: string
    logoUri: string
  }
  homeContent: {
    heroTitle: string
    heroText: string
    heroDesktopBackground: string
    heroMobileBackground?: string
    heroLogo: string
  }
  socials: ProjectSocials
}

// Define chain-specific content without tokens
const projectContentConfig: Record<
  SupportedChainIds,
  Omit<ProjectConfig, 'token' | 'oToken' | 'bToken' | 'veNft' | 'nativeToken'>
> = {
  [linea.id]: {
    title: 'Lynex',
    dexscreener: 'linea',
    branding: {
      tokenLogo: 'https://app.lynex.fi/logo.png',
      appUrl: 'https://app.lynex.fi/',
      logoUri: 'https://app.lynex.fi/images/header/logo.svg',
    },
    homeContent: {
      heroTitle: 'The Native Liquidity Layer Of Linea',
      heroText: "Step into the heart of Linea's intrinsic on-chain liquidity marketplace...",
      heroDesktopBackground: '/lynex-background.png',
      heroLogo: 'https://prod.spline.design/Gd9BNbU5whNCBPv7/scene.splinecode',
    },
    socials: {
      twitter: 'https://x.com/LynexFi',
      discord: 'https://discord.com/invite/3BFkJjPmB3',
      telegram: 'https://t.me/lynexfi',
      medium: 'https://medium.com/@lynexfi',
      legalDisclaimer: 'https://lynex.gitbook.io/lynex-docs/info-and-security/legal-disclaimer',
    },
  },
  [zircuit.id]: {
    title: 'Ocelex',
    dexscreener: 'zircuit',
    branding: {
      tokenLogo: '/projects/ocelex/logo.png',
      appUrl: 'https://forest.example.com',
      logoUri: '/projects/ocelex/logo.svg',
    },
    homeContent: {
      heroTitle: 'The Native Liquidity Layer Of Zircuit',
      heroText: `Step into the heart of Zircuit's intrinsic on-chain liquidity marketplace. Driven by state-of-the-art DEX
      infrastructure, we present an exceptionally efficient DeFi solution. Immerse yourself in the capabilities of Ocelex now!`,
      heroDesktopBackground: '/projects/ocelex/hero.png',
      heroLogo: 'https://prod.spline.design/qI9NfOj35hPXpnm5/scene.splinecode',
    },
    socials: {
      twitter: 'https://x.com/forestdex',
      discord: 'https://discord.gg/forest',
      telegram: 'https://t.me/forestdex',
      medium: 'https://blog.forestdex.com',
      legalDisclaimer: 'https://forestdex.com/legal',
    },
  },
}

// Automatically combine with token configurations
export const projectContent = Object.fromEntries(
  Object.entries(projectContentConfig).map(([chainId, content]) => [
    Number(chainId),
    {
      ...content,
      nativeToken: NATIVE_CURRENCY[Number(chainId) as SupportedChainIds],
      token: PROTOCOL_TOKEN[Number(chainId) as SupportedChainIds],
      oToken: PROTOCOL_OPTIONS_TOKEN[Number(chainId) as SupportedChainIds],
      bToken: PROTOCOL_BRIBE_TOKEN[Number(chainId) as SupportedChainIds],
      veNft: PROTOCOL_VE_NFT[Number(chainId) as SupportedChainIds],
    },
  ]),
) as Record<SupportedChainIds, ProjectConfig>

export default projectContent
