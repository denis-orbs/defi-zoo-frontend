import { linea, zircuit } from 'viem/chains'

import { SupportedChainIds } from './chains'

interface TokenConfig {
  name: string
  address: string
}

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
  token: TokenConfig
  veToken: TokenConfig
  oToken: TokenConfig
  bToken: TokenConfig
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

export const projectContent: Record<SupportedChainIds, ProjectConfig> = {
  [linea.id]: {
    title: 'Lynex',
    dexscreener: 'linea',
    token: {
      name: 'LYNX',
      address: '0x1a51b19CE03dbE0Cb44C1528E34a7EDD7771E9Af',
    },
    veToken: {
      name: 'veLYNX',
      address: '',
    },
    oToken: {
      name: 'oLYNX',
      address: '0x63349BA5E1F71252eCD56E8F950D1A518B400b60',
    },
    bToken: {
      name: 'bveLYNX',
      address: '0xe8a4c9B6a2b79Fd844c9e3AdBc8Dc841eEce557B',
    },
    branding: {
      tokenLogo: 'https://app.lynex.fi/logo.png',
      appUrl: 'https://app.lynex.fi/',
      logoUri: 'https://app.lynex.fi/images/header/logo.svg',
    },
    homeContent: {
      heroTitle: 'The Native Liquidity Layer Of Linea',
      heroText:
        "Step into the heart of Linea's intrinsic on-chain liquidity marketplace. Driven by state-of-the-art DEX infrastructure, we present an exceptionally efficient DeFi solution. Immerse yourself in the capabilities of Lynex now!",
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
    token: {
      name: 'OCX',
      address: '0x0000000000000000000000000000000000000005',
    },
    veToken: {
      name: 'veOCX',
      address: '0x0000000000000000000000000000000000000006',
    },
    oToken: {
      name: 'oOCX',
      address: '0x0000000000000000000000000000000000000007',
    },
    bToken: {
      name: 'bveOCX',
      address: '0x0000000000000000000000000000000000000008',
    },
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
      heroLogo: '/projects/ocelex/hero.png',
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

export default projectContent
