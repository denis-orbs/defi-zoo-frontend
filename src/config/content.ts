import { Chain, linea, polygon, tac, unichain, zircuit } from 'viem/chains'

import { Asset } from '@/state/assets/types'

import { injective, injectiveEvmTestnet, plasma, SupportedChainIds } from './chains'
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
  twitter?: string
  discord?: string
  telegram?: string
  medium?: string
  legalDisclaimer: string
  analyticsUrl: string
  docs: string
  gtag: string
}

export interface TutorialStepContent {
  title: string
  description?: string
  items?: string[]
  sections?: Array<{
    title?: string
    text?: string
    items?: string[]
  }>
}

export interface TutorialContent {
  title: string
  description?: string
  subtitle?: string
  buttonText: string
  route?: string
  externalLinkUrl?: string
  disabled?: boolean
  buttonVariant?: 'primary' | 'secondary'
  completionMessage?: string
  content?: {
    sections?: Array<{
      title?: string
      items?: string[]
      text?: string
    }>
  }
  steps?: TutorialStepContent[]
}

export interface OnboardingConfig {
  bannerImage: string
  availableTutorials: string[]
  home: {
    question: string
    subtitle?: string
    description: string
    introductionButtonVariant?: 'primary' | 'secondary'
  }
  tutorials: {
    [key: string]: TutorialContent
  }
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
  perpsUrl?: string
  bridgePartners: BridgePartner[]
  externalBridge?: string
  pointsDocs?: string
  adroll: {
    adv_id: string
    pix_id: string
  }
  branding: {
    tokenLogo: string
    pointsLogo?: string
    appUrl: string
    logoUri: string
    favicon: string
    manifest: string
    singleIcon?: string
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
    howItWorks?: string
    featuresV2?: {
      title: string
      description: string
      features: {
        title: string
        description: string
        icon: string
        bg: string
      }[]
    }
    introducing?: {
      tagline: string
      cardRouting: {
        title: string
        description: string
        totalUsd: number
        token0Balance: number
        token1Balance: number
      }
      cardVoting: {
        title: string
        description: string
      }
      cardEarn: {
        title: string
        description: string
      }
      cardRange: {
        title: string
        description: string
      }
      ctaButton: string
      ctaLink?: string
    }
    howWorks?: {
      headerTitle: string
      subheaderTitle: string
      descriptionTitle: string
      description: string
    }
    community?: {
      title: string
      ctaButton: string
    }
  }
  footerContent?: {
    description: string
  }
  socials: ProjectSocials
  docs?: {
    lock?: string
    delegation?: string
  }
  chatbotId: string
  onboarding?: OnboardingConfig
  navbar?: {
    swap?: string
    pools?: string
  }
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
      adv_id: 'WEZWJIBW7NBRFFAUDMQ53P',
      pix_id: 'MTZVLDBQXREOPOSWXX75WI',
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
      stakeCard: {
        title: 'Flexible Yield Strategies',
        description: `Earn passive income through dynamic liquidity strategies—concentrated positions, single-sided staking, and
        automated yield optimization. Whether you're new or advanced, Lynex makes your capital work harder.`,
      },
    },
    socials: {
      twitter: 'https://x.com/LynexFi',
      discord: 'https://discord.gg/Q46N9U7CQb',
      telegram: 'https://t.me/ZooFelines',
      medium: 'https://medium.com/@lynexfi',
      legalDisclaimer: 'https://lynex.gitbook.io/lynex-docs/info-and-security/legal-disclaimer',
      analyticsUrl: 'https://lookerstudio.google.com/u/6/reporting/2783b415-a9e8-417d-be02-8ac2d4027ff6/page/',
      docs: 'https://lynex.gitbook.io/lynex-docs',
      gtag: 'G-QHZWQ6S63W',
    },
    footerContent: {
      description: 'home.heroText.lynex',
    },
    docs: {
      lock: 'https://lynex.gitbook.io/lynex-docs/protocol-overview/dex-functionalities/lock',
      delegation: 'https://lynex.gitbook.io/lynex-docs/protocol-overview/dex-functionalities/voting/vote-for-a-manager',
    },
  },
  [zircuit.id]: {
    title: 'Ocelex',
    chain: zircuit,
    cookie3SiteId: '00b883e6-8595-492d-a5b6-f114b5abcc90',
    adroll: {
      adv_id: 'WEZWJIBW7NBRFFAUDMQ53P',
      pix_id: 'MTZVLDBQXREOPOSWXX75WI',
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
      stakeCard: {
        title: 'Flexible Yield Strategies',
        description: `Earn passive income through dynamic liquidity strategies—concentrated positions, single-sided staking, and
        automated yield optimization. Whether you're new or advanced, Ocelex makes your capital work harder.`,
      },
    },
    socials: {
      twitter: 'https://x.com/ocelexfi',
      discord: 'https://discord.gg/Q46N9U7CQb',
      telegram: 'https://t.me/ZooFelines',
      medium: 'https://mirror.xyz/ocelex.eth',
      legalDisclaimer: 'https://ocelex.gitbook.io/ocelex/info-and-security/legal-disclaimer',
      analyticsUrl: 'https://lookerstudio.google.com/u/0/reporting/3a1e76e5-a418-4b88-839b-e3ac777526ff/page/',
      docs: 'https://ocelex.gitbook.io/ocelex',
      gtag: 'G-SYVY2Y0NJD',
    },
    footerContent: {
      description: 'home.heroText.ocelex',
    },
    docs: {
      lock: 'https://ocelex.gitbook.io/ocelex/protocol-overview/dex-functionalities/lock',
      delegation: 'https://ocelex.gitbook.io/ocelex/protocol-overview/dex-functionalities/voting/vote-for-a-manager',
    },
  },
  [polygon.id]: {
    title: 'Catex',
    chain: polygon,
    cookie3SiteId: 'e67b8b03-0560-4016-abcb-5c2b1f35ddc8',
    adroll: {
      adv_id: 'WEZWJIBW7NBRFFAUDMQ53P',
      pix_id: 'MTZVLDBQXREOPOSWXX75WI',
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
      telegram: 'https://t.me/ZooFelines',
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
      telegram: 'https://t.me/ZooFelines',
      medium: 'https://mirror.xyz/0xEC1e9f2f584e8924B5dD21B55f5b0f171e8fBEE2',
      legalDisclaimer: 'https://catex.gitbook.io/catex/info-and-security/legal-disclaimer',
      analyticsUrl: '',
      docs: 'https://catex.gitbook.io/catex',
      gtag: 'G-2106ZPYF5H',
    },
    footerContent: {
      description: `Catex is the next-gen MetaDEX on Unichain, leveraging Uniswap V4 and automated liquidity management to deliver smarter trading,
      deeper liquidity, and efficient fee dynamics. Built to be fast, flexible, and sustainable—Catex is your new home for DeFi on Unichain.`,
    },
    docs: {
      lock: 'https://catex.gitbook.io/catex/core-functions/lock',
      delegation: 'https://catex.gitbook.io/catex/core-functions/voting/vote-delgation',
    },
    onboarding: {
      bannerImage: '/images/tutorial/catex-banner.svg',
      availableTutorials: ['provideLiquidity', 'swapping', 'lockAndVote', 'earnOptions', 'introduction'],
      home: {
        question: 'What is Catex?',
        subtitle: 'Catex is the Liquidity MetaLayer on Unichain',
        description:
          'Powered by Uniswap V4, Catex brings together concentrated liquidity, automated yield strategies, and a dynamic ve-token model to deliver efficient, sustainable DeFi.',
        introductionButtonVariant: 'primary',
      },
      tutorials: {
        introduction: {
          title: 'What Can I Do on Catex?',
          buttonText: 'Finish',
          buttonVariant: 'primary',
          completionMessage: 'Tutorial complete. Knowledge becomes access.\nYour Key to Ionex Perps: MINDLEVER',
          steps: [
            {
              title: 'Trade Tokens',
              items: [
                'Swap tokens across classic and concentrated pools',
                'Get optimized routing with aggregator integrations',
                'Customize trade preferences directly from the interface',
              ],
            },
            {
              title: 'Earn Rewards by Providing Liquidity',
              items: [
                'Use Automated Liquidity Managers (ALMs) for hands-free yield',
                'Stake ALM positions to earn oCATX rewards',
                'Understand differences at a glance',
              ],
            },
            {
              title: 'Earn by Locking CATX (veCATX Voting)',
              items: [
                'Lock CATX into veCATX and vote on emission gauges',
                'Earn a share of trading fees and incentives from voted pools',
                'Influence where emissions flow and maximize rewards',
              ],
            },
          ],
        },
        provideLiquidity: {
          title: 'Provide Liquidity',
          description: 'Supply liquidity into pools via manual or automated strategies',
          buttonText: 'Explore Liquidity Options',
          route: '/pools',
          buttonVariant: 'secondary',
          content: {
            sections: [
              {
                title: 'How You Earn:',
                items: [
                  'Manual positions: Earn trading fees',
                  'ALM (staked): Earn oCATX emissions',
                  'ALM (unstaked): No rewards',
                ],
              },
            ],
          },
        },
        swapping: {
          title: 'Swapping',
          description: 'Swap tokens with optimal routes and minimal fees',
          buttonText: 'Explore Swapping',
          route: '/swap',
          buttonVariant: 'secondary',
          content: {
            sections: [
              {
                title: 'What you can do:',
                items: [
                  'Swap tokens across classic and concentrated pools',
                  'Get optimized routing with aggregator integrations',
                  'Customize trade preferences directly from the interface',
                ],
              },
            ],
          },
        },
        lockAndVote: {
          title: 'Lock CATX and Vote',
          description: 'Lock CATX tokens into veCATX, and vote on liquidity pools to influence emission distribution.',
          buttonText: 'Explore Lock & Vote',
          route: '/dashboard/lock',
          buttonVariant: 'secondary',
          content: {
            sections: [
              {
                title: 'How You Earn:',
                items: [
                  'Share of trading fees and bribes from the pools you support',
                  'Direct emissions to specific pools to enhance rewards',
                ],
              },
            ],
          },
        },
        earnOptions: {
          title: 'Earn Options',
          description:
            'From yield farming and staking rewards to governance incentives and fee sharing, learn how to maximize your returns through different strategies and risk profiles.',
          buttonText: 'Explore Earn Options',
          route: '/dashboard/options',
          buttonVariant: 'secondary',
        },
      },
    },
  },
  [tac.id]: {
    title: 'Snap',
    chain: tac,
    cookie3SiteId: '',
    chatbotId: '',
    adroll: {
      adv_id: 'WEZWJIBW7NBRFFAUDMQ53P',
      pix_id: 'MTZVLDBQXREOPOSWXX75WI',
    },
    branding: {
      tokenLogo: '/projects/snap/tokenLogo.png',
      appUrl: 'https://www.snap.club/',
      logoUri: '/projects/snap/logocolor.png',
      favicon: '/favicon/snap/favicon.ico',
      manifest: '/favicon/snap/site.webmanifest',
      singleIcon: '/projects/snap/singleIcon.png',
    },
    bridge: '',
    bridgePartners: [],
    externalBridge: 'https://stargate.finance/bridge?dstChain=tac&dstToken=0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE',
    homeContent: {
      heroTitle: 'home.heroTitle.snap',
      heroText: 'home.heroText.snap',
      heroDesktopBackground: '/projects/snap/hero.png',
      heroLogo: 'https://prod.spline.design/izlOZVNaJuEW6yGG/scene.splinecode',
      tokenimicsUrl: '',
      tradeButton: 'home.tradeNow',
      metadataDescription:
        "Step into the heart of TAC's intrinsic on-chain liquidity marketplace. Driven by state-of-the-art DEX infrastructure, we present an exceptionally efficient DeFi solution. Immerse yourself in the capabilities of SNAP now",
      liquidityCard: {
        title: 'Introdcing SNAP',
        description:
          'SNAP is the TAC MetaDEX built for speed and fairness. Smart routing finds the best path across pools, so you trade with lower slippage and tighter prices. With deep liquidity and a simple in-wallet flow, you get better swaps every time.',
      },
      stakeCard: {
        title: 'Flexible Yield Strategies',
        description: `Earn passive income through dynamic liquidity strategies—concentrated positions, single-sided staking, and
        automated yield optimization. Whether you're new or advanced, Snap makes your capital work harder.`,
      },
      howItWorks: `<p><span class='font-semibold'>SNAP is more than just an exchange</span> - It’s a cycle that rewards everyone.</p><br>
    <p>Fees go back to liquidity providers and voters, emissions fuel the most active pools, and protocols can boost liquidity with targeted incentives. </p><br>
    <p>By working together, the SNAP community creates deeper markets and better prices for all.</p>`,

      featuresV2: {
        title: 'Why Snap with Us?',
        description: 'Built to boost TAC liquidity growth & ecosystem.',
        features: [
          {
            title: 'Better Prices that Snap',
            description: 'Smart routing and deep liquidity deliver tighter spreads and lower slippage on every trade.',
            icon: '/svgs/route.svg',
            bg: '/projects/snap/bgPrimaryCard.png',
          },
          {
            title: 'Snap Insights',
            description:
              'Live pool metrics, rewards, and fee flows give LPs and voters clear data for quick decisions.',
            icon: '/svgs/insights.svg',
            bg: '/projects/snap/bgPrimaryCard.png',
          },
          {
            title: 'Liquidity on Tap',
            description: 'Configurable gauges and incentives let each TAC project shape its own liquidity growth.',
            icon: '/svgs/liquidity.svg',
            bg: '/projects/snap/bgPrimaryCard.png',
          },
          {
            title: 'Snap-Safe Design',
            description:
              'Open-source contracts, time locks, and permissionless access safeguard every swap and reward.',
            icon: '/svgs/safe.svg',
            bg: '/projects/snap/bgSecondaryCard.png',
          },
          {
            title: 'Rewards that Snap Back',
            description:
              'Weekly votes redirect rewards to the busiest pools, compounding liquidity where demand is strongest.',
            icon: '/svgs/reload.svg',
            bg: '/projects/snap/bgSecondaryCard.png',
          },
          {
            title: 'Snap Support',
            description:
              'Docs, tooling, and direct help guide protocols in growing liquidity and running effective campaigns.',
            icon: '/svgs/support.svg',
            bg: '/projects/snap/bgSecondaryCard.png',
          },
        ],
      },
      introducing: {
        tagline: 'SNAP is the TAC MetaDEX built for speed and fairness.',
        cardRouting: {
          title: 'Smart Routing',
          description:
            'Smart routing finds the best path across pools, so you trade with lower slippage and tighter prices. With deep liquidity and a simple in-wallet flow, you get better swaps every time.',
          totalUsd: 319.58,
          token0Balance: 100,
          token1Balance: 0.1392,
        },
        cardVoting: {
          title: 'Set it once. We vote every epoch',
          description:
            'Delegate your veNFT and choose rules: by pool, or manager. Override anytime with a manual vote.',
        },
        cardEarn: {
          title: 'Earn while you chill',
          description:
            'Deposit LP to earn emissions. Turn on Auto-Lock to roll rewards back into your NFT—no extra clicks.',
        },
        cardRange: {
          title: 'Ranges without the headache',
          description:
            'Create/adjust ranges with a visual picker, use presets or choose a liquidity manager for auto-rebalances.',
        },
        ctaButton: 'Trade Now',
      },
      howWorks: {
        headerTitle: 'How SNAP Works',
        subheaderTitle: 'A community-built liquidity layer for TAC.',
        descriptionTitle: 'The SNAP Flywheel',
        description: `<span className='text-[18px] text-neutral-200 md:text-[16px]' style='opacity: 0.7'>
              Projects, traders, and LPs meet in deep TAC pools. Trading fees go to LPs and
              voters. Each week, SNAP holders lock and vote to direct new rewards toward active pools. More rewards attract more
              liquidity, which brings better prices and more volume.
            </span></br></br>
            <span className='text-[18px] text-neutral-200 md:text-[16px]' style='opacity: 0.7'>
              Simple flywheel, powerful results.
            </span>`,
      },
    },
    socials: {
      twitter: 'https://x.com/SNAP_DEX',
      discord: '',
      medium: 'https://blog.snap.club/',
      telegram: 'https://t.me/SNAP_DEX',
      legalDisclaimer: 'https://snap-3.gitbook.io/snap-docs/info-and-security/legal-disclaimer',
      analyticsUrl: '',
      docs: 'https://snap-3.gitbook.io/snap-docs',
      gtag: 'G-ZM8VNG810L',
    },
    footerContent: {
      description:
        'Snap is TAC’s MetaDEX for smarter trading, deeper liquidity, and fairer fee flow. Built by and for the TAC community.',
    },
  },
  [plasma.id]: {
    title: 'Ionex',
    chain: plasma,
    cookie3SiteId: '8b2c9d1e-fa47-4c89-b8f3-92a1d5c6e8f0', // Generate new ID
    adroll: {
      adv_id: 'WEZWJIBW7NBRFFAUDMQ53P',
      pix_id: 'MTZVLDBQXREOPOSWXX75WI',
    },
    branding: {
      tokenLogo: '/projects/ionex/tokenLogo.png',
      pointsLogo: '/projects/ionex/pointsLogo.png',
      appUrl: 'https://ionex.trade',
      logoUri: '/projects/ionex/logo.svg',
      favicon: '/favicon/ionex/favicon.ico',
      manifest: '/favicon/ionex/site.webmanifest',
    },
    chatbotId: 'b635eb8e-7a80-4fdd-ad74-82cbdfe145f8',
    bridge: 'https://app.plasma.to',
    perpsUrl: 'https://pro.ionex.trade',
    pointsDocs: 'https://docs.ionex.trade/tokenomics-ecosystem-wide/ionex-points',
    externalBridge:
      'https://stargate.finance/bridge?dstChain=plasma&dstToken=0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE',
    bridgePartners: [
      {
        name: 'Stargate Bridge',
        link: 'https://stargate.finance/',
        logo: 'stargate.svg',
      },
    ],
    homeContent: {
      heroTitle: 'Plasma’s Trading Hub',
      heroText:
        'Trade USDT with zero gas fees on Plasma. Unified spot and perps, deep liquidity, and institutional-grade execution, built for stablecoins.',
      heroDesktopBackground: '/projects/ionex/hero.png',
      // heroLogo: 'https://prod.spline.design/Gd9BNbU5whNCBPv7/scene.splinecode',
      heroLogo: '',
      tokenimicsUrl: 'https://docs.ionex.trade/tokenomics/initial-token-distribution',
      tradeButton: 'home.tradeNow',
      metadataDescription:
        'Ionex is Plasma’s trading hub, deep liquidity, and unified spot and perps with institutional‑grade execution.',
      tradeCard: {
        title: 'Perps and Spot in a single hub',
        description:
          'Trade USDT with zero gas fees on Plasma Network. Lightning-fast execution with institutional-grade liquidity and security.',
      },
      stakeCard: {
        title: 'Earn with your Liquidity',
        description:
          'Provide liquidity to earn rewards on the most efficient stablecoin trading infrastructure in DeFi.',
      },
      liquidityCard: {
        title: 'State of the art infrastructure',
        description:
          "Ionex's smart routing, deep liquidity, and latest AMM technology allow you to enjoy low slippage and high returns when swapping one cryptocurrency for another.",
      },

      featuresV2: {
        title: 'Why Ape with Us?',
        description: 'Built to boost stablecoin liquidity & ecosystem growth.',
        features: [
          {
            title: 'Better execution',
            description: 'Smart routing and deep liquidity deliver tighter spreads and lower slippage on every trade.',
            icon: '/svgs/route.svg',
            bg: '/projects/snap/bgPrimaryCard.png',
          },
          {
            title: 'Integrated Hub',
            description: 'Integrate your assets into Ionex Hub for seamless spot and perps trading and liquidity.',
            icon: '/svgs/insights.svg',
            bg: '/projects/snap/bgPrimaryCard.png',
          },
          {
            title: 'Institutional Grade',
            description: 'Built on Plasma Network for high throughput and low latency.',
            icon: '/svgs/liquidity.svg',
            bg: '/projects/snap/bgPrimaryCard.png',
          },
          // {
          //   title: 'Plasma-Safe Design',
          //   description: 'Open-source contracts, time locks, and permissionless access safeguard every swap and reward.',
          //   icon: '/svgs/safe.svg',
          //   bg: '/projects/snap/bgSecondaryCard.png',
          // },
          // {
          //   title: 'Rewards that Give Back',
          //   description:
          //     'Weekly votes redirect rewards to the busiest pools, compounding liquidity where demand is strongest.',
          //   icon: '/svgs/reload.svg',
          //   bg: '/projects/snap/bgSecondaryCard.png',
          // },
          // {
          //   title: 'Ionex Support',
          //   description:
          //     'Docs, tooling, and direct help guide protocols in growing liquidity and running effective campaigns.',
          //   icon: '/svgs/support.svg',
          //   bg: '/projects/snap/bgSecondaryCard.png',
          // },
        ],
      },
    },
    footerContent: {
      description:
        "Ionex is Plasma's premier stablecoin DEX. Built for efficient trading, deep liquidity, and institutional-grade DeFi infrastructure",
    },
    socials: {
      twitter: 'https://x.com/IonexTrade',
      discord: 'https://discord.gg/QzWsSXT4JW',
      telegram: 'https://t.me/IonexTrade',
      // medium: 'https://medium.com/@ionexfi',
      legalDisclaimer: 'https://docs.ionex.trade/info-and-security/legal-disclaimer',
      analyticsUrl: 'https://analytics.ionex.fi',
      docs: 'https://docs.ionex.trade',
      gtag: 'G-2SR3D54P1C',
    },
    onboarding: {
      bannerImage: '/images/tutorial/ionex-banner.png',
      availableTutorials: [
        'perpsTrading',
        'provideLiquidity',
        'swapping',
        'lockAndVote',
        'earnOptions',
        'introduction',
      ],
      home: {
        question: 'What is Ionex?',
        description:
          'Ionex is the MetaPerp on Plasma, a next-generation platform for on-chain perpetual futures. Powered by Orbs Perpetual Hub, it combines CeFi-grade execution, DeFi composability, and self-custody.',
        introductionButtonVariant: 'secondary',
      },
      tutorials: {
        introduction: {
          title: 'What Can I Do on Ionex?',
          buttonText: 'Finish',
          buttonVariant: 'secondary',
          completionMessage: 'Tutorial complete. Knowledge becomes access.\nYour Key to Ionex Perps: MINDLEVER',
          steps: [
            {
              title: 'Trade Perpetuals',
              description:
                'Access on-chain perpetuals with deep aggregated liquidity and fast, self-custodial trading, with CeFi-level execution.',
              sections: [
                {
                  title: 'You can:',
                  items: [
                    'Open long or short positions with leverage',
                    'Manage margin, funding rates, and PnL',
                    'Earn Ionex Points and qualify for future airdrop',
                  ],
                },
              ],
            },
            {
              title: 'Provide Liquidity & Earn',
              description: 'Supply liquidity to Ionex pools and become the backbone of on-chain trading.',
              sections: [
                {
                  title: 'You can:',
                  items: [
                    'Earn Ionex Points and oINX emissions (coming soon)',
                    'Use manual or upcoming ALM strategies',
                  ],
                },
              ],
            },
            {
              title: 'Lock, Vote & Grow',
              description: 'Lock your INX tokens into veINX, your key to governance and weekly rewards.',
              sections: [
                {
                  title: 'You can:',
                  items: [
                    'Vote on pools to direct emissions',
                    'Earn trading fees and incentives from the pools you voted for',
                    'Redeem bveINX to increase your position',
                  ],
                },
              ],
            },
          ],
        },
        perpsTrading: {
          title: 'Trade Perpetuals',
          description:
            'Access on-chain perpetual futures with deep aggregated liquidity, institutional-grade, and self-custody, powered by Orbs Perpetual Hub.',
          buttonText: 'Start Trading',
          externalLinkUrl: 'https://pro.ionex.trade',
          buttonVariant: 'secondary',
          content: {
            sections: [
              {
                title: 'What you can do:',
                items: [
                  'Open long and short positions with leverage',
                  'Manage margin, funding rates, and liquidations directly on-chain',
                  'Track PnL and manage positions in real time',
                  'Enjoy CeFi-grade execution without sacrificing decentralization',
                ],
              },
              {
                title: 'How You Earn:',
                items: ['Earn Ionex Points for every trade'],
              },
            ],
          },
        },
        provideLiquidity: {
          title: 'Provide Liquidity',
          description: 'Supply liquidity to Ionex pools manually or through automated strategies (ALMs coming soon).',
          buttonText: 'Explore Liquidity Options',
          route: '/pools',
          buttonVariant: 'secondary',
          content: {
            sections: [
              {
                title: 'How You Earn:',
                items: [
                  'Manual positions: Earn Ionex points',
                  'ALM (staked): Earn oINX emissions (coming soon)',
                  'ALM (unstaked): No rewards (coming soon)',
                ],
              },
            ],
          },
        },
        swapping: {
          title: 'Swap Tokens',
          description: 'Swap tokens seamlessly with optimized routes and minimal slippage.',
          buttonText: 'Start Swapping',
          route: '/swap',
          buttonVariant: 'secondary',
          content: {
            sections: [
              {
                title: 'What you can do:',
                items: [
                  'Swap tokens across classic and concentrated pools',
                  'Get best-price routing through integrated aggregators',
                  'Customize trade preferences directly from the interface',
                ],
              },
            ],
          },
        },
        lockAndVote: {
          title: 'Lock INX and Vote',
          description: 'Lock INX to receive veINX, and direct emissions by voting on gauges.',
          buttonText: 'Explore Locking',
          route: '/dashboard/lock',
          buttonVariant: 'secondary',
          disabled: true,
          content: {
            sections: [
              {
                title: 'How You Earn:',
                items: [
                  'A share of trading fees and incentives from the pools you support',
                  'Influence emission flow to maximize your rewards',
                ],
              },
            ],
          },
        },
        earnOptions: {
          title: 'Earn Option Tokens',
          description: 'Earn oINX and bveINX as part of the Ionex reward system.',
          buttonText: 'Explore Options',
          route: '/dashboard/options',
          buttonVariant: 'secondary',
          disabled: true,
          content: {
            sections: [
              {
                title: 'How You Earn:',
                items: [
                  'oINX: Redeem 1:1 for veINX or at a discount for $INX',
                  'bveINX: Convert 1:1 into veINX for long-term rewards',
                ],
              },
            ],
          },
        },
      },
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
    chatbotId: '',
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
      adv_id: 'WEZWJIBW7NBRFFAUDMQ53P',
      pix_id: 'MTZVLDBQXREOPOSWXX75WI',
    },
    chatbotId: '',
    bridgePartners: [],
    externalBridge: 'https://bridge.injective.network',
    branding: {
      tokenLogo: '/projects/pumex/tokenLogo.png',
      appUrl: 'https://app.pumex.fi',
      logoUri: '/projects/pumex/logo.png',
      favicon: '/favicon/pumex/favicon.ico',
      manifest: '/favicon/pumex/site.webmanifest',
      singleIcon: '/projects/pumex/singleIcon.png',
    },
    homeContent: {
      heroTitle: 'The Injective MetaDEX',
      heroText:
        'The next-gen MetaDEX on Injective, leveraging modularity, hooks and automated liquidity management to deliver smarter trading, deeper liquidity, and efficient fee dynamics. Built to be fast, flexible, and sustainable.',
      heroDesktopBackground: '/projects/pumex/hero.png',
      heroLogo: '/projects/pumex/hero.png',
      tokenimicsUrl: 'https://pumex.gitbook.io/pumex-docs/tokenomics/tokens',
      tradeButton: 'home.tradeNow',
      metadataDescription:
        'The next-gen MetaDEX on Injective, leveraging modularity, hooks and automated liquidity management to deliver smarter trading, deeper liquidity, and efficient fee dynamics. Built to be fast, flexible, and sustainable.',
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
      featuresV2: {
        title: 'Why Trade & Build on Pumex',
        description: 'Built to make Injective markets feel effortless.',
        features: [
          {
            title: 'Best Execution',
            description: 'Routes across native + whitelisted sources to maximize output after fees and gas.',
            icon: '/svgs/route.svg',
            bg: '/projects/snap/bgPrimaryCard.png',
          },
          {
            title: 'Real-Time Signals',
            description: 'On-chain data and dashboards so you can act fast and allocate smarter.',
            icon: '/svgs/insights.svg',
            bg: '/projects/snap/bgPrimaryCard.png',
          },
          {
            title: 'Programmable Liquidity',
            description: 'Spin up pools, target rewards, and grow TVL with flexible emissions.',
            icon: '/svgs/liquidity.svg',
            bg: '/projects/snap/bgPrimaryCard.png',
          },
          {
            title: 'DeFi-Safe Design',
            description: 'Audited, open-source code with timelocks and multisigs.',
            icon: '/svgs/safe.svg',
            bg: '/projects/snap/bgSecondaryCard.png',
          },
          {
            title: 'Vote-Directed Emissions',
            description: 'Rewards follow demand, compounding liquidity and improving prices.',
            icon: '/svgs/reload.svg',
            bg: '/projects/snap/bgSecondaryCard.png',
          },
          {
            title: 'Bootstrapping Support',
            description: 'Docs, integrations, and hands-on help protocols to scale liquidity.',
            icon: '/svgs/support.svg',
            bg: '/projects/snap/bgSecondaryCard.png',
          },
        ],
      },
      introducing: {
        tagline: 'Built for Injective. Designed for everyone.',
        cardRouting: {
          title: 'Smart Routing',
          description:
            'Finds the best executable price across all native sources and approved external routes. Lower slippage, fewer reverts, better fills.',
          totalUsd: 385.58,
          token0Balance: 50,
          token1Balance: 2566,
        },
        cardVoting: {
          title: 'Set it once. Auto-vote every week',
          description:
            'Delegate your veNFT and choose rules: by pool, or manager. Override anytime with a manual vote.',
        },
        cardEarn: {
          title: 'Earn on Autopilot',
          description:
            'Deposit once. Strategies keep your liquidity in range while automations handle reward actions in the background.',
        },
        cardRange: {
          title: 'Smart ranges, clear controls',
          description:
            'Choose a range with the slider, apply presets, or let an ALM manage rebalances. Designed to keep you active, not micromanaging.',
        },
        ctaButton: 'Provide Liquidity',
        ctaLink: '/pools',
      },
      howWorks: {
        headerTitle: 'How Value Flows on Pumex',
        subheaderTitle:
          'Holders, protocols, LPs and traders connected in one flow of votes, emissions, liquidity and fees.',
        descriptionTitle: 'Value flow on Pumex',
        description: `<ol class="list-decimal pl-6 space-y-3 text-[18px] text-neutral-200 md:text-[16px]" style="opacity: 0.7">
  <li><strong>PMX → vePMX</strong>:</br> Voting power is created.</li>
  <li><strong>Vote on gauges</strong>:</br> Each epoch, vePMX directs emissions to specific pools.</li>
  <li><strong>Protocols boost</strong>:</br> Projects can add incentives ("bribes") to attract votes.</li>
  <li><strong>LPs provide depth</strong>:</br> Deposits earn emissions; trading fees are routed to vePMX voters.</li>
  <li><strong>Traders route best price</strong>:</br> Smart routing drives volume across Pumex pools.</li>
  <li><strong>Volume → fees → voters</strong>:</br> Fees are streamed to the pool's vePMX voters; voters re-allocate next epoch.</li>
</ol></br><span><strong>Value flywheel:</strong></br> Votes → Emissions → Liquidity → Better prices → Volume → Fees to voters → Smarter votes.
</span>`,
      },
      community: {
        title: 'Ready to join Pumex?',
        ctaButton: 'Enter Discord',
      },
    },
    socials: {
      twitter: 'https://x.com/PumexFi',
      discord: 'https://discord.gg/Q46N9U7CQb',
      medium: 'https://paragraph.com/@pumex',
      legalDisclaimer: 'https://pumex.gitbook.io/pumex-docs/info-and-security/legal-disclaimer',
      telegram: 'https://t.me/zoofelines',
      analyticsUrl: '',
      docs: 'https://pumex.gitbook.io/pumex-docs',
      gtag: 'G-NKXG8PEJDN',
    },
    footerContent: {
      description: 'Pumex is Injective’s MetaDEX — smart routing, modular V4, and automated liquidity.',
    },
    navbar: {
      swap: 'Trade',
      pools: 'Liquidity',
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
