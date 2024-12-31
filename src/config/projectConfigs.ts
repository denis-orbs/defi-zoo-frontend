import { bsc, linea, zircuit } from 'viem/chains'

import { ProjectConfigs } from './types'

export const projects: ProjectConfigs = {
  [linea.id]: {
    title: 'Lynex',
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
      heroDesktopBackground: '/images/home/hero/background.png',
      heroLogo: '/images/home/hero/hero-logo.png',
    },
    socials: {
      twitter: 'https://x.com/LynexFi',
      discord: 'https://discord.com/invite/3BFkJjPmB3',
      telegram: 'https://t.me/lynexfi',
      medium: 'https://medium.com/@lynexfi',
      legalDisclaimer: 'https://lynex.gitbook.io/lynex-docs/info-and-security/legal-disclaimer',
    },
  },
  [bsc.id]: {
    title: 'Ocean Protocol',
    token: {
      name: 'OCEAN',
      address: '0x0000000000000000000000000000000000000001',
    },
    veToken: {
      name: 'veOCEAN',
      address: '0x0000000000000000000000000000000000000002',
    },
    oToken: {
      name: 'oOCEAN',
      address: '0x0000000000000000000000000000000000000003',
    },
    bToken: {
      name: 'bveOCEAN',
      address: '0x0000000000000000000000000000000000000004',
    },
    branding: {
      tokenLogo: 'https://s2.coinmarketcap.com/static/img/coins/64x64/3911.png',
      appUrl: 'https://ocean.example.com',
      logoUri: 'https://s2.coinmarketcap.com/static/img/coins/64x64/3911.png',
    },
    homeContent: {
      heroTitle: 'Decentralized Data Economy',
      heroText: 'Ocean Protocol unlocks the value of data. Powered by blockchain technology and ready for AI.',
      heroDesktopBackground: 'https://cdn.pixabay.com/photo/2016/11/29/04/19/ocean-1867285_1280.jpg',
      heroLogo: 'https://s2.coinmarketcap.com/static/img/coins/200x200/3911.png',
    },
    socials: {
      twitter: 'https://x.com/oceanprotocol',
      discord: 'https://discord.gg/ocean',
      telegram: 'https://t.me/oceanprotocol',
      medium: 'https://blog.oceanprotocol.com',
      legalDisclaimer: 'https://oceanprotocol.com/legal',
    },
  },
  [zircuit.id]: {
    title: 'Forest DEX',
    token: {
      name: 'FOREST',
      address: '0x0000000000000000000000000000000000000005',
    },
    veToken: {
      name: 'veFOREST',
      address: '0x0000000000000000000000000000000000000006',
    },
    oToken: {
      name: 'oFOREST',
      address: '0x0000000000000000000000000000000000000007',
    },
    bToken: {
      name: 'bveFOREST',
      address: '0x0000000000000000000000000000000000000008',
    },
    branding: {
      tokenLogo:
        'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/assets/0x1a7e4e63778B4f12a199C062f3eFdD288afCBce8/logo.png',
      appUrl: 'https://forest.example.com',
      logoUri:
        'https://raw.githubusercontent.com/trustwallet/assets/master/blockchains/ethereum/assets/0x1a7e4e63778B4f12a199C062f3eFdD288afCBce8/logo.png',
    },
    homeContent: {
      heroTitle: 'Sustainable DeFi Trading',
      heroText: 'Carbon-neutral trading platform with a focus on environmental sustainability.',
      heroDesktopBackground: 'https://cdn.pixabay.com/photo/2015/12/01/20/28/forest-1072828_1280.jpg',
      heroLogo: 'https://cdn.pixabay.com/photo/2015/12/01/20/28/road-1072823_1280.jpg',
    },
    socials: {
      twitter: 'https://x.com/forestdex',
      discord: 'https://discord.gg/forest',
      telegram: 'https://t.me/forestdex',
      medium: 'https://blog.forestdex.com',
      legalDisclaimer: 'https://forestdex.com/legal',
    },
  },
  // },
  // royal: {
  //   title: 'Royal Exchange',
  //   token: {
  //     name: 'ROYAL',
  //     address: '0x0000000000000000000000000000000000000009',
  //   },
  //   veToken: {
  //     name: 'veROYAL',
  //     address: '0x0000000000000000000000000000000000000010',
  //   },
  //   oToken: {
  //     name: 'oROYAL',
  //     address: '0x0000000000000000000000000000000000000011',
  //   },
  //   bToken: {
  //     name: 'bveROYAL',
  //     address: '0x0000000000000000000000000000000000000012',
  //   },
  //   branding: {
  //     tokenLogo: 'https://cdn-icons-png.flaticon.com/512/5266/5266921.png',
  //     appUrl: 'https://royal.example.com',
  //     logoUri: 'https://cdn-icons-png.flaticon.com/512/5266/5266921.png',
  //   },
  //   homeContent: {
  //     heroTitle: 'Premium Trading Experience',
  //     heroText: 'Luxury meets DeFi in this premium trading platform designed for sophisticated traders.',
  //     heroDesktopBackground: 'https://cdn.pixabay.com/photo/2016/11/29/05/45/astronomy-1867616_1280.jpg',
  //     heroLogo: 'https://cdn.pixabay.com/photo/2012/04/18/13/23/sun-37012_1280.png',
  //   },
  //   socials: {
  //     twitter: 'https://x.com/royalexchange',
  //     discord: 'https://discord.gg/royal',
  //     telegram: 'https://t.me/royalexchange',
  //     medium: 'https://blog.royalexchange.com',
  //     legalDisclaimer: 'https://royalexchange.com/legal',
  //   },
  // },
  // crimson: {
  //   title: 'Crimson Finance',
  //   token: {
  //     name: 'CRIMSON',
  //     address: '0x0000000000000000000000000000000000000013',
  //   },
  //   veToken: {
  //     name: 'veCRIMSON',
  //     address: '0x0000000000000000000000000000000000000014',
  //   },
  //   oToken: {
  //     name: 'oCRIMSON',
  //     address: '0x0000000000000000000000000000000000000015',
  //   },
  //   bToken: {
  //     name: 'bveCRIMSON',
  //     address: '0x0000000000000000000000000000000000000016',
  //   },
  //   branding: {
  //     tokenLogo: 'https://cdn-icons-png.flaticon.com/512/7619/7619770.png',
  //     appUrl: 'https://crimson.example.com',
  //     logoUri: 'https://cdn-icons-png.flaticon.com/512/7619/7619770.png',
  //   },
  //   homeContent: {
  //     heroTitle: 'Bold Trading Solutions',
  //     heroText: 'Aggressive trading strategies meet sophisticated risk management.',
  //     heroDesktopBackground: 'https://cdn.pixabay.com/photo/2017/07/03/20/17/abstract-2468874_1280.jpg',
  //     heroLogo: 'https://cdn-icons-png.flaticon.com/512/6357/6357734.png',
  //   },
  //   socials: {
  //     twitter: 'https://x.com/crimsonfinance',
  //     discord: 'https://discord.gg/crimson',
  //     telegram: 'https://t.me/crimsonfinance',
  //     medium: 'https://blog.crimsonfinance.com',
  //     legalDisclaimer: 'https://crimsonfinance.com/legal',
  //   },
  // },
  // sunset: {
  //   title: 'Sunset DEX',
  //   token: {
  //     name: 'SUNSET',
  //     address: '0x0000000000000000000000000000000000000017',
  //   },
  //   veToken: {
  //     name: 'veSUNSET',
  //     address: '0x0000000000000000000000000000000000000018',
  //   },
  //   oToken: {
  //     name: 'oSUNSET',
  //     address: '0x0000000000000000000000000000000000000019',
  //   },
  //   bToken: {
  //     name: 'bveSUNSET',
  //     address: '0x0000000000000000000000000000000000000020',
  //   },
  //   branding: {
  //     tokenLogo: 'https://cdn-icons-png.flaticon.com/512/169/169367.png',
  //     appUrl: 'https://sunset.example.com',
  //     logoUri: 'https://cdn-icons-png.flaticon.com/512/169/169367.png',
  //   },
  //   homeContent: {
  //     heroTitle: 'Trading Never Sleeps',
  //     heroText: '24/7 automated trading solutions for the modern DeFi trader.',
  //     heroDesktopBackground: 'https://cdn.pixabay.com/photo/2016/09/07/11/37/sunset-1651426_1280.jpg',
  //     heroLogo: 'https://cdn-icons-png.flaticon.com/512/3222/3222800.png',
  //   },
  //   socials: {
  //     twitter: 'https://x.com/sunsetdex',
  //     discord: 'https://discord.gg/sunset',
  //     telegram: 'https://t.me/sunsetdex',
  //     medium: 'https://blog.sunsetdex.com',
  //     legalDisclaimer: 'https://sunsetdex.com/legal',
  //   },
  // },
}
