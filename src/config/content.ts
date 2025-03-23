import { Chain, linea, polygon, zircuit } from 'viem/chains'

import { Asset } from '@/state/assets/types'

import { SupportedChainIds } from './chains'
import {
  NATIVE_CURRENCY,
  PROTOCOL_BRIBE_TOKEN,
  PROTOCOL_OPTIONS_TOKEN,
  PROTOCOL_TOKEN,
  PROTOCOL_VE_NFT,
} from './tokens'

interface BridgePartner {
  name: string
  link: string
  logo?: string
}

interface ProjectSocials {
  twitter: string
  discord: string
  telegram: string
  medium: string
  legalDisclaimer: string
  analyticsUrl: string
  docs: string
  gtag: string
}

export interface ProjectConfig {
  title: string
  chain: Chain
  nativeToken: Asset
  token: Asset
  veNft: Asset
  oToken: Asset
  bToken: Asset
  bridge?: string
  bridgePartners: BridgePartner[]
  branding: {
    tokenLogo: string
    appUrl: string
    logoUri: string
    favicon: string
    manifest: string
  }
  homeContent: {
    heroTitle: string
    heroText: string
    heroDesktopBackground: string
    heroMobileBackground?: string
    heroLogo: string
    tokenimicsUrl: string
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
    chain: linea,
    branding: {
      tokenLogo: 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/refs/heads/main/tokens/assets/LYNX.png',
      appUrl: 'https://app.lynex.fi/',
      logoUri: 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/refs/heads/main/metadata/lynex.svg',
      favicon: '/favicon/lynex/favicon.ico',
      manifest: '/favicon/lynex/site.webmanifest',
    },
    bridgePartners: [
      {
        name: 'Linea Bridge',
        link: 'https://bridge.linea.build/',
        logo: 'linea-bridge.png',
      },
      {
        name: 'Owlto',
        link: 'https://owlto.finance/bridge',
        logo: 'owlto-bridge.jpeg',
      },
      {
        name: 'Symbiosis',
        link: 'https://app.symbiosis.finance/swap?chainOut=Linea&tokenOut=ETH',
        logo: 'symbiosis-bridge.svg',
      },
      {
        name: 'Orbiter',
        link: 'https://www.orbiter.finance/?source=Ethereum&dest=Linea&token=ETH',
        logo: 'orbiter-bridge.png',
      },
      {
        name: 'Rhino.fi',
        link: 'https://app.rhino.fi/bridge?token=ETH&chainOut=LINEA&chain=BASE',
        logo: 'rhino-bridge.svg',
      },
      {
        name: 'XRGB',
        link: 'https://www.xrgb.xyz/',
        logo: 'xrgb-bridge.jpg',
      },
      {
        name: 'Free.tech',
        link: 'https://free.tech/',
        logo: 'freetech-bridge.png',
      },
      {
        name: 'Galaxy',
        link: 'https://galaxy.exchange/swap?affiliate=lynex',
        logo: 'galaxy-bridge.png',
      },
      {
        name: 'Retro Bridge',
        link: 'https://app.retrobridge.io/?tokenFrom=ETH&source=Ethereum&destination=Linea&tokenTo=ETH',
        logo: 'retro-bridge.png',
      },
    ],
    homeContent: {
      heroTitle: 'The Native Liquidity Layer Of Linea',
      heroText: `Step into the heart of Linea's intrinsic on-chain liquidity marketplace. Driven by state-of-the-art DEX infrastructure,
        we present an exceptionally efficient DeFi solution. Immerse yourself in the capabilities of Lynex now!`,
      heroDesktopBackground: '/lynex-background.png',
      heroLogo: 'https://prod.spline.design/Gd9BNbU5whNCBPv7/scene.splinecode',
      tokenimicsUrl: 'https://lynex.gitbook.io/lynex-docs/tokenomics/initial-token-distribution',
    },
    socials: {
      twitter: 'https://x.com/LynexFi',
      discord: 'https://discord.com/invite/3BFkJjPmB3',
      telegram: 'https://t.me/lynexfi',
      medium: 'https://medium.com/@lynexfi',
      legalDisclaimer: 'https://lynex.gitbook.io/lynex-docs/info-and-security/legal-disclaimer',
      analyticsUrl: 'https://lookerstudio.google.com/u/6/reporting/2783b415-a9e8-417d-be02-8ac2d4027ff6/page/',
      docs: 'https://lynex.gitbook.io/lynex-docs',
      gtag: 'G-QHZWQ6S63W',
    },
  },
  [zircuit.id]: {
    title: 'Ocelex',
    chain: zircuit,
    branding: {
      tokenLogo: '/projects/ocelex/logo.png',
      appUrl: 'https://app.ocelex.fi',
      logoUri: '/projects/ocelex/logo.svg',
      favicon: '/favicon/ocelex/favicon.ico',
      manifest: '/favicon/ocelex/site.webmanifest',
    },
    bridge: 'https://bridge.zircuit.com/',
    bridgePartners: [],
    homeContent: {
      heroTitle: 'The Native Liquidity Layer Of Zircuit',
      heroText: `Step into the heart of Zircuit's intrinsic on-chain liquidity marketplace. Driven by state-of-the-art DEX
      infrastructure, we present an exceptionally efficient DeFi solution. Immerse yourself in the capabilities of Ocelex now!`,
      heroDesktopBackground: '/projects/ocelex/hero.png',
      heroLogo: 'https://prod.spline.design/qI9NfOj35hPXpnm5/scene.splinecode',
      tokenimicsUrl: 'https://ocelex.gitbook.io/ocelex/tokenomics/initial-supply-and-emissions-schedule',
    },
    socials: {
      twitter: 'https://x.com/ocelexfi',
      discord: 'https://discord.com/invite/rTkZNbNggh',
      medium: 'https://mirror.xyz/ocelex.eth',
      telegram: 'https://t.me/ocelexfi',
      legalDisclaimer: 'https://ocelex.gitbook.io/ocelex/info-and-security/legal-disclaimer',
      analyticsUrl: 'https://lookerstudio.google.com/u/0/reporting/3a1e76e5-a418-4b88-839b-e3ac777526ff/page/',
      docs: 'https://ocelex.gitbook.io/ocelex',
      gtag: 'G-SYVY2Y0NJD',
    },
  },
  [polygon.id]: {
    title: 'Catex',
    chain: polygon,
    bridgePartners: [],
    branding: {
      tokenLogo: '/projects/catex/tokenLogo.png',
      appUrl: 'https://app.catex.fi',
      logoUri: '/projects/catex/logo.png',
      favicon: '/favicon/catex/favicon.ico',
      manifest: '/favicon/catex/site.webmanifest',
    },
    homeContent: {
      heroTitle: 'The Native Liquidity Layer Of Polygon',
      heroText: `Step into the heart of Polygon's intrinsic on-chain liquidity marketplace. Driven by state-of-the-art DEX
      infrastructure, we present an exceptionally efficient DeFi solution. Immerse yourself in the capabilities of Catex now!`,
      heroDesktopBackground: '/projects/catex/hero.png',
      heroLogo: 'https://prod.spline.design/HMpabGtTt1kY04Hs/scene.splinecode',
      tokenimicsUrl: '',
    },
    socials: {
      twitter: 'https://x.com/catexfi',
      discord: 'https://discord.com/invite/rTkZNbNggh',
      medium: 'https://mirror.xyz/catex.eth',
      telegram: 'https://t.me/catexfi',
      legalDisclaimer: 'https://catex.gitbook.io/catex/info-and-security/legal-disclaimer',
      analyticsUrl: 'https://lookerstudio.google.com/u/0/reporting/3a1e76e5-a418-4b88-839b-e3ac777526ff/page/',
      docs: 'https://ocelex.gitbook.io/ocelex',
      gtag: '',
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
