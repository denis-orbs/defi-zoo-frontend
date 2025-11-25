import BigNumber from 'bignumber.js'
import dayjs from 'dayjs'
import { bsc, linea, opBNB, unichain, zircuit } from 'viem/chains'

// TODO: CLEAN UP THIS ENTIRE FILE

/**
 * @dev Add support for more chains by adding a new chains to SUPPORTED_CHAIN_IDS array.
 *
 * @/lib/sdk only has limited support for networks and must be extended to support more networks.
 */

export const SUPPORTED_CHAIN_IDS = <const>[bsc.id, opBNB.id, linea.id, zircuit.id, unichain.id]
// Helper type: Supported chains
export type SupportedChainIds = (typeof SUPPORTED_CHAIN_IDS)[number]
// Helper type: Record of Supported chains
export type ChainRecord<T> = Record<SupportedChainIds, T>

export const LOCALES = {
  en: 'en',
  zh: 'zh',
}

export type TxnStatus = 'WAITING' | 'PENDING' | 'SUCCESS' | 'FAILED' | 'START'
export const TXN_STATUS: Record<TxnStatus, TxnStatus> = {
  START: 'START',
  WAITING: 'WAITING',
  PENDING: 'PENDING',
  SUCCESS: 'SUCCESS',
  FAILED: 'FAILED',
}

export const LOTTERY_STATUS = {
  UNKNOWN: 0,
  WON: 1,
  LOST: 2,
}

export const V1_ROUTE_ASSETS: ChainRecord<{ symbol: string; address: string; logoURI: string }[]> = {
  [bsc.id]: [
    {
      symbol: 'WETH',
      address: '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c',
      logoURI: 'https://cdn.thena.fi/assets/WBNB.png',
    },
    {
      symbol: 'BUSD',
      address: '0xe9e7CEA3DedcA5984780Bafc599bD69ADd087D56',
      logoURI: 'https://cdn.thena.fi/assets/BUSD.png',
    },
    {
      symbol: 'USDC',
      address: '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d',
      logoURI: 'https://cdn.thena.fi/assets/USDC.png',
    },
    {
      symbol: 'USDT',
      address: '0x55d398326f99059fF775485246999027B3197955',
      logoURI: 'https://cdn.thena.fi/assets/USDT.png',
    },
    {
      symbol: 'FRAX',
      address: '0x90c97f71e18723b0cf0dfa30ee176ab653e89f40',
      logoURI: 'https://cdn.thena.fi/assets/FRAX.png',
    },
    {
      symbol: 'BNBx',
      address: '0x1bdd3cf7f79cfb8edbb955f20ad99211551ba275',
      logoURI: 'https://cdn.thena.fi/assets/BNBx.png',
    },
    {
      symbol: 'CUSD',
      address: '0xFa4BA88Cf97e282c505BEa095297786c16070129',
      logoURI: 'https://cdn.thena.fi/assets/CUSD.png',
    },
    {
      symbol: 'HAY',
      address: '0x0782b6d8c4551B9760e74c0545a9bCD90bdc41E5',
      logoURI: 'https://cdn.thena.fi/assets/HAY.png',
    },
    {
      symbol: 'USD+',
      address: '0xe80772eaf6e2e18b651f160bc9158b2a5cafca65',
      logoURI: 'https://cdn.thena.fi/assets/USD+.png',
    },
    {
      symbol: 'stkBNB',
      address: '0xc2e9d07f66a89c44062459a47a0d2dc038e4fb16',
      logoURI: 'https://cdn.thena.fi/assets/stkBNB.png',
    },
    {
      symbol: 'ankrBNB',
      address: '0x52F24a5e03aee338Da5fd9Df68D2b6FAe1178827',
      logoURI: 'https://cdn.thena.fi/assets/ankrBNB.png',
    },
    {
      symbol: 'THE',
      address: '0xF4C8E32EaDEC4BFe97E0F595AdD0f4450a863a11',
      logoURI: 'https://thena.fi/logo.png',
    },
  ],
  [opBNB.id]: [
    {
      symbol: 'WETH',
      address: '0x4200000000000000000000000000000000000006',
      logoURI: 'https://cdn.thena.fi/assets/WBNB.png',
    },
    {
      symbol: 'USDT',
      address: '0x9e5aac1ba1a2e6aed6b32689dfcf62a509ca96f3',
      logoURI: 'https://cdn.thena.fi/assets/USDT.png',
    },
    {
      symbol: 'ETH',
      address: '0xe7798f023fc62146e8aa1b36da45fb70855a77ea',
      logoURI: 'https://cdn.thena.fi/assets/ETH.png',
    },
    {
      symbol: 'BTCB',
      address: '0x7c6b91d9be155a6db01f749217d76ff02a7227f2',
      logoURI: 'https://cdn.thena.fi/assets/BTCB.png',
    },
  ],
  [linea.id]: [
    {
      symbol: 'WETH',
      address: '0xe5D7C2a44FfDDf6b295A15c148167daaAf5Cf34f',
      logoURI: 'https://cdn.thena.fi/assets/ETH.png',
    },
    {
      symbol: 'LYNX',
      address: '0x1a51b19CE03dbE0Cb44C1528E34a7EDD7771E9Af',
      logoURI: 'https://app.lynex.fi/logo.png',
    },
    {
      symbol: 'USDC',
      address: '0x176211869cA2b568f2A7D4EE941E073a821EE1ff',
      logoURI: 'https://cdn.thena.fi/assets/USDC.png',
    },
    {
      symbol: 'USDT',
      address: '0xA219439258ca9da29E9Cc4cE5596924745e12B93',
      logoURI: 'https://cdn.thena.fi/assets/USDT.png',
    },
    {
      symbol: 'USD+',
      address: '0xb79dd08ea68a908a97220c76d19a6aa9cbde4376',
      logoURI: 'https://cdn.thena.fi/assets/USD+.png',
    },
  ],
  [zircuit.id]: [
    {
      symbol: 'WETH',
      address: '0x4200000000000000000000000000000000000006',
      logoURI: 'https://cdn.thena.fi/assets/ETH.png',
    },
    {
      symbol: 'USDC',
      address: '0x3b952c8C9C44e8Fe201e2b26F6B2200203214cfF',
      logoURI: 'https://cdn.thena.fi/assets/USDC.png',
    },
    {
      symbol: 'USDT',
      address: '0x46dDa6a5a559d861c06EC9a95Fb395f5C3Db0742',
      logoURI: 'https://cdn.thena.fi/assets/USDT.png',
    },
    {
      symbol: 'USDC',
      address: '0x5d3a1ff2b6bab83b63cd9ad0787074081a52ef34',
      logoURI: 'https://cdn.thena.fi/assets/USDC.png',
    },
  ],
  [unichain.id]: [
    {
      symbol: 'WETH',
      address: '0x4200000000000000000000000000000000000006',
      logoURI: 'https://cdn.thena.fi/assets/ETH.png',
    },
    {
      symbol: 'USDC',
      address: '0x078D782b760474a361dDA0AF3839290b0EF57AD6',
      logoURI: 'https://cdn.thena.fi/assets/USDC.png',
    },
    {
      symbol: 'USDT',
      address: '0x9151434b16b9763660705744891fa906f660ecc5',
      logoURI: 'https://cdn.thena.fi/assets/USDT.png',
    },
  ],
}

export const UNKNOWN_LOGO = 'https://cdn.thena.fi/assets/UKNOWN.png'

export const NEXT_EPOCH_TIMESTAMP = 1696464000

export const ONE_DAY_UNIX = 86400

export const V1_MULTI_CHAIN_START_TIME: ChainRecord<number> = {
  [bsc.id]: 1672790400,
  [opBNB.id]: 1701993600,
  [linea.id]: 1707955200,
  [zircuit.id]: 1733961600,
  [unichain.id]: 1752105600,
}

export const FUSION_MULTI_CHAIN_START_TIME: ChainRecord<number> = {
  [bsc.id]: 1681862400,
  [opBNB.id]: 1702339200,
  [linea.id]: 1707955200,
  [zircuit.id]: 1733961600,
  [unichain.id]: 1752105600,
}

export const NEW_POOLS: ChainRecord<string[]> = {
  [bsc.id]: ['0xdc6f26e5f8a7ea128a8a06ce07681b3cde5280f2', '0x01dd2d28eeb95d740acb5344b1e2c99b61cc3e64'],
  [opBNB.id]: [],
  [linea.id]: [],
  [zircuit.id]: [],
  [unichain.id]: [],
}

export const STABLE_TOKENS: ChainRecord<Record<string, string>> = {
  [bsc.id]: {
    BUSD: '0xe9e7CEA3DedcA5984780Bafc599bD69ADd087D56',
    USDT: '0x55d398326f99059fF775485246999027B3197955',
    USDC: '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d',
    DAI: '0x1af3f329e8be154074d8769d1ffa4ee058b1dbc3',
    DEI: '0xDE1E704dae0B4051e80DAbB26ab6ad6c12262DA0',
    USD: '0xe80772eaf6e2e18b651f160bc9158b2a5cafca65',
    ETS: '0x5B852898CD47d2Be1d77D30377b3642290f5Ec75',
    HAY: '0x0782b6d8c4551B9760e74c0545a9bCD90bdc41E5',
    FRAX: '0x90c97f71e18723b0cf0dfa30ee176ab653e89f40',
    CUSD: '0xFa4BA88Cf97e282c505BEa095297786c16070129',
    MAI: '0x3F56e0c36d275367b8C502090EDF38289b3dEa0d',
    DOLA: '0x2F29Bc0FFAF9bff337b31CBe6CB5Fb3bf12e5840',
    DUSD: '0x8ec1877698acf262fe8ad8a295ad94d6ea258988',
    CASH: '0x54c331bb7d32fbfc17bc9accab2e2d12d0d1b222',
    USDV: '0x953e94caf91a1e32337d0548b9274f337920edfa',
  },
  [opBNB.id]: {
    USDT: '0x9e5aac1ba1a2e6aed6b32689dfcf62a509ca96f3',
  },
  [linea.id]: {
    BUSD: '0x7d43AABC515C356145049227CeE54B608342c0ad',
    USDT: '0xA219439258ca9da29E9Cc4cE5596924745e12B93',
    USDC: '0x176211869cA2b568f2A7D4EE941E073a821EE1ff',
    DAI: '0x4af15ec2a0bd43db75dd04e62faa3b8ef36b00d5',
    WDAI: '0x023617babed6cef5da825bea8363a5a9862e120f',
    DEI: '0xDE1E704dae0B4051e80DAbB26ab6ad6c12262DA0',
    USD: '0xe80772eaf6e2e18b651f160bc9158b2a5cafca65',
    ETS: '0x5B852898CD47d2Be1d77D30377b3642290f5Ec75',
    HAY: '0x0782b6d8c4551B9760e74c0545a9bCD90bdc41E5',
    FRAX: '0x90c97f71e18723b0cf0dfa30ee176ab653e89f40',
    CUSD: '0xFa4BA88Cf97e282c505BEa095297786c16070129',
    MAI: '0xf3B001D64C656e30a62fbaacA003B1336b4ce12A',
    DOLA: '0x2F29Bc0FFAF9bff337b31CBe6CB5Fb3bf12e5840',
    wUSDR: '0x2952beb1326acCbB5243725bd4Da2fC937BCa087',
    DUSD: '0xa88b54e6b76fb97cdb8ecae868f1458e18a953f4',
    EURO3: '0x3f817b28da4940f018c6b5c0a11c555ebb1264f9',
    USDON: '0xb79dd08ea68a908a97220c76d19a6aa9cbde4376',
    USDTON: '0x1e1f509963a6d33e169d9497b11c7dbfe73b7f13',
    EUSD: '0xBA2f9e7ae9F5f03FCe7D560f986743659e768bbF',
    USDE: '0x5d3a1Ff2b6BAb83b63cd9AD0787074081a52ef34',
    sUSDE: '0x211Cc4DD073734dA055fbF44a2b4667d5E5fE5d2',
    'USD+': '0xb79dd08ea68a908a97220c76d19a6aa9cbde4376',
  },
  [zircuit.id]: {
    USDT: '0x46dDa6a5a559d861c06EC9a95Fb395f5C3Db0742',
    USDC: '0x3b952c8C9C44e8Fe201e2b26F6B2200203214cfF',
    USDE: '0x5d3a1ff2b6bab83b63cd9ad0787074081a52ef34',
  },
  [unichain.id]: {
    USDC: '0x078D782b760474a361dDA0AF3839290b0EF57AD6',
    USDT: '0x9151434b16b9763660705744891fa906f660ecc5',
  },
}

export const DoubleRewarders = {
  [bsc.id]: [
    {
      pairAddress: '0x2b3510f57365aa17bff8e6360ea67c136175dc6d',
      doubleRewarderAddress: '0xA7266B2303725F731851dfE944a432f8A2EA5c9c',
      doubleRewarderSymbol: 'PSTAKE',
    },
    {
      pairAddress: '0x3765476bffe43cf4c0656bf3a7529c54ae247056',
      doubleRewarderAddress: '0x28BB19EAFB1f637ECC754f458f9d415b00287AF7',
      doubleRewarderSymbol: 'liveTHE',
    },
  ],
  [opBNB.id]: [],
  [linea.id]: [],
  [zircuit.id]: [],
}

export const PAIR_TYPES = {
  All: 'All Pools',
  LSD: 'Conc Liquidity',
  STABLE: 'Stable',
  CLASSIC: 'Classic',
  VOLATILE: 'Volatile',
  INTEGRAL: 'Integral',
}

// Define pool types enum
export enum PoolType {
  ALL = 'All',
  CONCENTRATED = 'Conc Liquidity',
  STABLE = 'Stable',
  CLASSIC = 'Classic',
  INTEGRAL = 'Integral',
}

export const FusionRangeType = {
  ICHI_RANGE: 'ichi',
  GAMMA_RANGE: 'gamma',
  DEFIEDGE_RANGE: 'defiedge',
  MANUAL_RANGE: 'manual',
}

export const GAMMA_TYPES = ['Narrow', 'Wide', 'Correlated', 'CL_Stable', 'Clip']

export const TAX_ASSETS: ChainRecord<string[]> = {
  [bsc.id]: [
    '0x74ccbe53f77b08632ce0cb91d3a545bf6b8e0979', // fBOMB
    '0xc95cd75dcea473a30c8470b232b36ee72ae5dcc2', // CHAM
    '0x3a806a3315e35b3f5f46111adb6e2baf4b14a70d', // LIBERA
    '0x9a7b04fd5788ea39819723e7eb9ef5f609bc57ab', // cpTHE
    '0x5dbcb073bedb36a411b5dd9b23b47ccbb5f7238f', // cpTHENA
    '0xa7266989b0df675cc8257d53b6bc1358faf6626a', // IPAD
    '0xa1a020d3b354d6460ee3c272976f213160bd6b1c', // FS
  ],
  [opBNB.id]: [],
  [linea.id]: [
    '0x74ccbe53f77b08632ce0cb91d3a545bf6b8e0979', // fBOMB
    '0x8cf881799e3b5ab24271a9b66b6ca2b0e575b1ef', // fBOMB (new)
    '0x5ba62cbdab03ac70652293e5f5f8afc919cffd78', // FLY
    '0x889400fB9BDE04BFdf353cC718fED3d6dDcF735F', // WEF
  ],
  [zircuit.id]: [
    '0x74ccbe53f77b08632ce0cb91d3a545bf6b8e0979', // fBOMB
    '0x8cf881799e3b5ab24271a9b66b6ca2b0e575b1ef', // fBOMB (new)
    '0x5ba62cbdab03ac70652293e5f5f8afc919cffd78', // FLY
    '0x889400fB9BDE04BFdf353cC718fED3d6dDcF735F', // WEF
  ],
  [unichain.id]: [],
}

export const STABLE_FEE = 0.0001
export const VOLATILE_FEE = 0.0025
export const TVL_INCREASE = 1e6

export const TXN_TYPE = {
  ALL: 'All',
  SWAP: 'Swaps',
  ADD: 'Adds',
  REMOVE: 'Removes',
}

export const ANALYTIC_VERSIONS = {
  v1: 'v1',
  fusion: 'fusion',
  total: 'total',
}

export const ANALYTIC_CHART = {
  ONE_MONTH_CHART: 1,
  THREE_MONTH_CHART: 2,
  SIX_MONTH_CHART: 3,
  ONE_YEAR_CHART: 4,
  ALL_CHART: 5,
  CHART_COUNT: 60, // limit analytics chart items not more than 60
}

export const TC_TIMESTAMP = {
  MIN_REG: 3600 * 1000,
  MAX_REG: 3600 * 24 * 7 * 1000,
  MIN_TS: 3600 * 1000,
  MAX_TS: 3600 * 24 * 7 * 1000 * 4,
}

export const TC_STEPS = ['DETAILS', 'TIME SETTINGS', 'TYPE AND TOKENS', 'FEES AND PRIZES']

export const TC_PARTICIPANTS = {
  MIN: 2,
  MAX: 1000,
}

export const MAX_ASSETS_PRIZE_TOKEN = 8

export const TC_MARKET_TYPES = {
  ALL: 'ALL',
  SPOT: 'SPOT',
  PERPETUAL: 'PERPETUALS',
}

export const DEPOSIT_TYPE = {
  FREE: false,
  FIXED: true,
}

export const WIN_TYPE = {
  AMOUNT: false,
  PNL: true,
}

export const ZERO_ADDRESS = '0x0000000000000000000000000000000000000000'

const { MIN_REG, MIN_TS } = TC_TIMESTAMP

const roundupTime = () => {
  const finalTS = dayjs()

  let hours = finalTS.hour()
  let minutes = finalTS.minute()

  if (minutes < 30) {
    minutes = 30
  } else {
    minutes = 0
    hours = hours === 23 ? 0 : hours + 1
  }

  return dayjs().set('hour', hours).set('minute', minutes).valueOf()
}

export const INIT_VALUES = {
  name: '',
  description: '',
  maxParticipants: 1000,
  timestamp: {
    registrationStart: roundupTime(), // start timestamp
    registrationEnd: roundupTime() + MIN_REG, // end timestamp
    startTimestamp: roundupTime() + MIN_REG * 1.5, // registration start timestamp
    endTimestamp: roundupTime() + MIN_REG + MIN_TS, // registration end timestamp
  },
  market: TC_MARKET_TYPES.SPOT,
  participantCount: 0,
  participants: [],
  prize: {
    placements: 2, //  number of placements
    ownerFee: 0, //  owner fee
    totalPrize: [''], //  total prize amounts
    token: [], //  prize tokens
    weights: [0, 0], //  placement weights
    // winType: false, //  win type
  },
  competitionRules: {
    startingBalance: '', //  starting balance
    winningToken: null, //  winning token
    tradingTokens: [], //  trading tokens
    pairIds: [],
    minimumBalance: '', // minimum balance
  },
  entryFee: [], // entry fee of 0 prize token
  owner: {
    id: '',
  }, // owner address
  tcAddress: ZERO_ADDRESS, // trading competition contract address
  depositType: DEPOSIT_TYPE.FREE,
  winType: WIN_TYPE.PNL,
}

export const SWAP_TYPES = {
  SWAP: '1',
  TWAP: '2',
  LIMIT: '3',
  STOP_LOSS: '4',
  TAKE_PROFIT: '5',
}

export const TWAP_SWAP_TYPES = [SWAP_TYPES.TWAP, SWAP_TYPES.LIMIT, SWAP_TYPES.STOP_LOSS, SWAP_TYPES.TAKE_PROFIT]

export const trade2EarnStartTime = 1712534400

export const AuthToken = 'defizoo-token'
export const NotShowDiscoverArenaModal = 'not-show-discover-arena-modal'

export const BIG_ZERO = BigNumber(0)
