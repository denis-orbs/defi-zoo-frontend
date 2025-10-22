import { Chain, linea, polygon, unichain, zircuit } from 'viem/chains'

import { Asset } from '@/state/assets/types'

import { injective, injectiveEvmTestnet, SupportedChainIds } from './chains'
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
  adroll: {
    adv_id: string
    pix_id: string
  }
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
    metadataDescription: string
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
    tradeButton: string
  }
  footerContent?: {
    description: string
  }
  socials: ProjectSocials
  chatbotId: string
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
    adroll: {
      adv_id: 'B6HTEQA7MNFPTKGIQW5CWG',
      pix_id: '5WH4NOXZBFDFZAWL2NDO2S',
    },
    branding: {
      tokenLogo: 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/refs/heads/main/tokens/assets/LYNX.png',
      appUrl: 'https://app.lynex.fi/',
      logoUri: 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/refs/heads/main/metadata/lynex.svg',
      favicon: '/favicon/lynex/favicon.ico',
      manifest: '/favicon/lynex/site.webmanifest',
    },
    chatbotId: 'c220075d-6e61-4abd-b6e4-d9f09751cfce',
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
      heroTitle: 'home.heroTitle.lynex',
      heroText: 'home.heroText.lynex',
      heroDesktopBackground: '/lynex-background.png',
      heroLogo: 'https://prod.spline.design/Gd9BNbU5whNCBPv7/scene.splinecode',
      tokenimicsUrl: 'https://lynex.gitbook.io/lynex-docs/tokenomics/initial-token-distribution',
      tradeButton: 'home.tradeNow',
      metadataDescription:
        "Step into the heart of Linea's intrinsic on-chain liquidity marketplace. Driven by state-of-the-art DEX infrastructure, we present an exceptionally efficient DeFi solution. Immerse yourself in the capabilities of Lynex now",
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
    adroll: {
      adv_id: '7AGEN2LSPFGUXOCJDQG7KY',
      pix_id: 'O26DRF4FW5CMDJIIHS77VB',
    },
    branding: {
      tokenLogo: '/projects/ocelex/logo.png',
      appUrl: 'https://app.ocelex.fi',
      logoUri: '/projects/ocelex/logo.svg',
      favicon: '/favicon/ocelex/favicon.ico',
      manifest: '/favicon/ocelex/site.webmanifest',
    },
    chatbotId: 'e9af7d83-b2a5-4563-98c2-49dc078bea3f',
    bridge: 'https://bridge.zircuit.com/',
    bridgePartners: [],
    homeContent: {
      heroTitle: 'home.heroTitle.ocelex',
      heroText: 'home.heroText.ocelex',
      heroDesktopBackground: '/projects/ocelex/hero.png',
      heroLogo: 'https://prod.spline.design/qI9NfOj35hPXpnm5/scene.splinecode',
      tokenimicsUrl: 'https://ocelex.gitbook.io/ocelex/tokenomics/initial-supply-and-emissions-schedule',
      tradeButton: 'home.tradeNow',
      metadataDescription:
        "Step into the heart of Zircuit's intrinsic on-chain liquidity marketplace. Driven by state-of-the-art DEX infrastructure, we present an exceptionally efficient DeFi solution. Immerse yourself in the capabilities of Ocelex now",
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
    adroll: {
      adv_id: 'E5TO67WLD5DKXDPGZGCT5K',
      pix_id: '547YRGUKQRDZVD6RTUFWB7',
    },
    chatbotId: 'db9be514-52ac-44ee-b9ed-e1d77f0bdab7',
    bridgePartners: [],
    branding: {
      tokenLogo: '/projects/catex/tokenLogo.png',
      appUrl: 'https://app.catex.fi',
      logoUri: '/projects/catex/logo.png',
      favicon: '/favicon/catex/favicon.ico',
      manifest: '/favicon/catex/site.webmanifest',
    },
    homeContent: {
      heroTitle: 'home.heroTitle.catex',
      heroText: 'home.heroText.catex',
      heroDesktopBackground: '/projects/catex/hero.png',
      heroLogo: 'https://prod.spline.design/HMpabGtTt1kY04Hs/scene.splinecode',
      tokenimicsUrl: 'https://catex.gitbook.io/catex/tokenomics/tokens',
      tradeButton: 'home.tradeNow',
      metadataDescription:
        'Catex is the next-gen MetaDEX on Polygon, leveraging Uniswap V4 and automated liquidity management to deliver smarter trading, deeper liquidity, and efficient fee dynamics. Built to be fast, flexible, and sustainable—Catex is your new home for DeFi on Polygon.',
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
    adroll: {
      adv_id: 'WEZWJIBW7NBRFFAUDMQ53P',
      pix_id: 'MTZVLDBQXREOPOSWXX75WI',
    },
    chatbotId: 'db9be514-52ac-44ee-b9ed-e1d77f0bdab7',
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
      tradeButton: 'home.tradeNow',
      metadataDescription:
        'Catex is the next-gen MetaDEX on Unichain, leveraging Uniswap V4 and automated liquidity management to deliver smarter trading, deeper liquidity, and efficient fee dynamics.',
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
        "Catex is Unichain's advanced MetaDEX — built for efficient trading, aligned incentives, and long-term DeFi sustainability",
    },
  },
  [injectiveEvmTestnet.id]: {
    title: 'Pumex',
    chain: injectiveEvmTestnet,
    cookie3SiteId: 'e67b8b03-0560-4016-abcb-5c2b1f35ddc8',
    adroll: {
      adv_id: '',
      pix_id: '',
    },
    chatbotId: 'db9be514-52ac-44ee-b9ed-e1d77f0bdab7',
    bridgePartners: [],
    branding: {
      tokenLogo: '/projects/pumex/tokenLogo.png',
      appUrl: 'https://app.pumex.fi',
      logoUri: '/projects/pumex/logo.png',
      favicon: '/favicon/pumex/favicon.ico',
      manifest: '/favicon/pumex/site.webmanifest',
    },
    homeContent: {
      heroTitle: 'The MetaDEX Built for Injective',
      heroText: `Pumex is the next-gen MetaDEX on Injective, leveraging Uniswap V4 and automated liquidity management to deliver smarter trading,
       deeper liquidity, and efficient fee dynamics. Built to be fast, flexible, and sustainable—Pumex is your new home for DeFi on Injective.`,
      heroDesktopBackground: '/projects/pumex/hero.png',
      heroLogo: '/projects/pumex/hero.png',
      tokenimicsUrl: 'https://pumex.gitbook.io/pumex/tokenomics/tokens',
      tradeButton: 'home.tradeNow',
      metadataDescription:
        'Pumex is the next-gen MetaDEX on Injective, leveraging Uniswap V4 and automated liquidity management to deliver smarter trading, deeper liquidity, and efficient fee dynamics. Built to be fast, flexible, and sustainable—Pumex is your new home for DeFi on Injective.',
      tradeCard: {
        title: 'Trade Smarter',
        description:
          'Powered by Uniswap V4 tech, Pumex delivers smooth swaps, optimized routes, and low slippage—all with MetaDEX-grade performance.',
      },
      stakeCard: {
        title: 'Flexible Yield Strategies',
        description: `Earn passive income through dynamic liquidity strategies—concentrated positions, single-sided staking, and
        automated yield optimization. Whether you're new or advanced, Pumex makes your capital work harder.`,
      },
      liquidityCard: {
        title: 'Connected Liquidity',
        description: `Pumex brings liquidity together—connecting top assets, protocols, and LPs into one unified MetaDEX layer. With Uniswap V4
          hooks and smart routing, Pumex becomes the bridge between deep liquidity and efficient execution.`,
      },
    },
    socials: {
      twitter: 'https://x.com/PumexFi',
      discord: 'https://discord.gg/Q46N9U7CQb',
      medium: 'https://mirror.xyz/0xEC1e9f2f584e8924B5dD21B55f5b0f171e8fBEE2',
      legalDisclaimer: 'https://pumex.gitbook.io/pumex/info-and-security/legal-disclaimer',
      analyticsUrl: '',
      docs: 'https://pumex.gitbook.io/pumex',
      gtag: 'G-NKXG8PEJDN',
    },
    footerContent: {
      description:
        "Pumex is Injective's advanced MetaDEX — built for efficient trading, aligned incentives, and long-term DeFi sustainability",
    },
  },
  [injective.id]: {
    title: 'Pumex',
    chain: injective,
    cookie3SiteId: 'e67b8b03-0560-4016-abcb-5c2b1f35ddc8',
    adroll: {
      adv_id: '',
      pix_id: '',
    },
    chatbotId: 'db9be514-52ac-44ee-b9ed-e1d77f0bdab7',
    bridgePartners: [],
    branding: {
      tokenLogo: '/projects/pumex/tokenLogo.png',
      appUrl: 'https://app.pumex.fi',
      logoUri: '/projects/pumex/logo.png',
      favicon: '/favicon/pumex/favicon.ico',
      manifest: '/favicon/pumex/site.webmanifest',
    },
    homeContent: {
      heroTitle: 'The MetaDEX Built for Injective',
      heroText: `Pumex is the next-gen MetaDEX on Injective, leveraging Uniswap V4 and automated liquidity management to deliver smarter trading,
       deeper liquidity, and efficient fee dynamics. Built to be fast, flexible, and sustainable—Pumex is your new home for DeFi on Injective.`,
      heroDesktopBackground: '/projects/pumex/hero.png',
      heroLogo: '/projects/pumex/hero.png',
      tokenimicsUrl: 'https://pumex.gitbook.io/pumex/tokenomics/tokens',
      tradeButton: 'home.tradeNow',
      metadataDescription:
        'Pumex is the next-gen MetaDEX on Injective, leveraging Uniswap V4 and automated liquidity management to deliver smarter trading, deeper liquidity, and efficient fee dynamics. Built to be fast, flexible, and sustainable—Pumex is your new home for DeFi on Injective.',
      tradeCard: {
        title: 'Trade Smarter',
        description:
          'Powered by Uniswap V4 tech, Pumex delivers smooth swaps, optimized routes, and low slippage—all with MetaDEX-grade performance.',
      },
      stakeCard: {
        title: 'Flexible Yield Strategies',
        description: `Earn passive income through dynamic liquidity strategies—concentrated positions, single-sided staking, and
        automated yield optimization. Whether you're new or advanced, Pumex makes your capital work harder.`,
      },
      liquidityCard: {
        title: 'Connected Liquidity',
        description: `Pumex brings liquidity together—connecting top assets, protocols, and LPs into one unified MetaDEX layer. With Uniswap V4
          hooks and smart routing, Pumex becomes the bridge between deep liquidity and efficient execution.`,
      },
    },
    socials: {
      twitter: 'https://x.com/PumexFi',
      discord: 'https://discord.gg/Q46N9U7CQb',
      medium: 'https://mirror.xyz/0xEC1e9f2f584e8924B5dD21B55f5b0f171e8fBEE2',
      legalDisclaimer: 'https://pumex.gitbook.io/pumex/info-and-security/legal-disclaimer',
      analyticsUrl: '',
      docs: 'https://pumex.gitbook.io/pumex',
      gtag: 'G-NKXG8PEJDN',
    },
    footerContent: {
      description:
        "Pumex is Injective's advanced MetaDEX — built for efficient trading, aligned incentives, and long-term DeFi sustainability",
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
