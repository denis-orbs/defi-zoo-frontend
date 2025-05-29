import { Chain, linea, polygon, unichain, zircuit } from 'viem/chains'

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
  telegram?: string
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
  cookie3SiteId: string
  homeContent: {
    heroTitle: string
    heroText: string
    heroDesktopBackground: string
    heroMobileBackground?: string
    heroLogo: string
    tokenimicsUrl: string
    tradeCard?: {
      title: string
      description: string
    }
    stakeCard?: {
      title: string
      description: string
    }
    liquidityCard?: {
      title: string
      description: string
    }
  }
  footerContent?: {
    description: string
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
    cookie3SiteId: '84beae03-dee1-4ea7-b9e3-721561244463',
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
      discord: 'https://discord.gg/Q46N9U7CQb',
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
    cookie3SiteId: '00b883e6-8595-492d-a5b6-f114b5abcc90',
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
      discord: 'https://discord.gg/Q46N9U7CQb',
      medium: 'https://mirror.xyz/ocelex.eth',
      legalDisclaimer: 'https://ocelex.gitbook.io/ocelex/info-and-security/legal-disclaimer',
      analyticsUrl: 'https://lookerstudio.google.com/u/0/reporting/3a1e76e5-a418-4b88-839b-e3ac777526ff/page/',
      docs: 'https://ocelex.gitbook.io/ocelex',
      gtag: 'G-SYVY2Y0NJD',
    },
  },
  [polygon.id]: {
    title: 'Catex',
    chain: polygon,
    cookie3SiteId: 'e67b8b03-0560-4016-abcb-5c2b1f35ddc8',
    bridgePartners: [],
    branding: {
      tokenLogo: '/projects/catex/tokenLogo.png',
      appUrl: 'https://app.catex.fi',
      logoUri: '/projects/catex/logo.png',
      favicon: '/favicon/catex/favicon.ico',
      manifest: '/favicon/catex/site.webmanifest',
    },
    homeContent: {
      heroTitle: 'The MetaDEX Built for Polygon',
      heroText: `Catex is the next-gen MetaDEX on Polygon, leveraging Uniswap V4 and automated liquidity management to deliver smarter trading,
       deeper liquidity, and efficient fee dynamics. Built to be fast, flexible, and sustainable—Catex is your new home for DeFi on Polygon.`,
      heroDesktopBackground: '/projects/catex/hero.png',
      heroLogo: 'https://prod.spline.design/HMpabGtTt1kY04Hs/scene.splinecode',
      tokenimicsUrl: 'https://catex.gitbook.io/catex/tokenomics/tokens',
      tradeCard: {
        title: 'Trade Smarter',
        description:
          'Powered by Uniswap V4 tech, Catex delivers smooth swaps, optimized routes, and low slippage—all with MetaDEX-grade performance.',
      },
      stakeCard: {
        title: 'Flexible Yield Strategies',
        description: `Earn passive income through dynamic liquidity strategies—concentrated positions, single-sided staking, and
        automated yield optimization. Whether you're new or advanced, Catex makes your capital work harder.`,
      },
      liquidityCard: {
        title: 'Connected Liquidity',
        description: `Catex brings liquidity together—connecting top assets, protocols, and LPs into one unified MetaDEX layer. With Uniswap V4
          hooks and smart routing, Catex becomes the bridge between deep liquidity and efficient execution.`,
      },
    },
    socials: {
      twitter: 'https://x.com/Catex_Fi',
      discord: 'https://discord.gg/Q46N9U7CQb',
      medium: 'https://mirror.xyz/0xEC1e9f2f584e8924B5dD21B55f5b0f171e8fBEE2',
      legalDisclaimer: 'https://catex.gitbook.io/catex/info-and-security/legal-disclaimer',
      analyticsUrl: '',
      docs: 'https://catex.gitbook.io/catex',
      gtag: 'G-2106ZPYF5H',
    },
    footerContent: {
      description:
        "Catex is Polygon's advanced MetaDEX — built for efficient trading, aligned incentives, and long-term DeFi sustainability",
    },
  },
  [unichain.id]: {
    title: 'Catex',
    chain: unichain,
    cookie3SiteId: 'e67b8b03-0560-4016-abcb-5c2b1f35ddc8',
    bridgePartners: [],
    bridge:
      'https://jumper.exchange/?fromChain=137&fromToken=0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619&toChain=130&toToken=0x0000000000000000000000000000000000000000',
    branding: {
      tokenLogo: '/projects/catex/tokenLogo.png',
      appUrl: 'https://app.catex.fi',
      logoUri: '/projects/catex/logo.png',
      favicon: '/favicon/catex/favicon.ico',
      manifest: '/favicon/catex/site.webmanifest',
    },
    homeContent: {
      heroTitle: 'The MetaDEX Built for Unichain',
      heroText: `Catex is the next-gen MetaDEX on Unichain, leveraging Uniswap V4 and automated liquidity management to deliver smarter trading,
       deeper liquidity, and efficient fee dynamics. Built to be fast, flexible, and sustainable—Catex is your new home for DeFi on Unichain.`,
      heroDesktopBackground: '/projects/catex/hero.png',
      heroLogo: 'https://prod.spline.design/HMpabGtTt1kY04Hs/scene.splinecode',
      tokenimicsUrl: 'https://catex.gitbook.io/catex/tokenomics/tokens',
      tradeCard: {
        title: 'Trade Smarter',
        description:
          'Powered by Uniswap V4 tech, Catex delivers smooth swaps, optimized routes, and low slippage—all with MetaDEX-grade performance.',
      },
      stakeCard: {
        title: 'Flexible Yield Strategies',
        description: `Earn passive income through dynamic liquidity strategies—concentrated positions, single-sided staking, and
        automated yield optimization. Whether you're new or advanced, Catex makes your capital work harder. `,
      },
      liquidityCard: {
        title: 'Connected Liquidity',
        description: `Catex brings liquidity together—connecting top assets, protocols, and LPs into one unified MetaDEX layer. With Uniswap V4
          hooks and smart routing, Catex becomes the bridge between deep liquidity and efficient execution.`,
      },
    },
    socials: {
      twitter: 'https://x.com/Catex_Fi',
      discord: 'https://discord.gg/Q46N9U7CQb',
      medium: 'https://mirror.xyz/0xEC1e9f2f584e8924B5dD21B55f5b0f171e8fBEE2',
      legalDisclaimer: 'https://catex.gitbook.io/catex/info-and-security/legal-disclaimer',
      analyticsUrl: '',
      docs: 'https://catex.gitbook.io/catex',
      gtag: 'G-2106ZPYF5H',
    },
    footerContent: {
      description:
        "Catex is Unichain's advanced MetaDEX — built for efficient trading, aligned incentives, and long-term DeFi sustainability",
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
