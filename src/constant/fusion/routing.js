// a list of tokens by chain
import { bsc, linea, opBNB, zircuit } from 'viem/chains'

import { Token, WBNB } from '@/lib/sdk'

export const toToken = t => new Token(t.chainId, t.address, t.decimals, t.symbol, t.name)

const routeAssets = {
  [bsc.id]: {
    BNB: {
      name: 'Wrapped BNB',
      symbol: 'WBNB',
      address: '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c',
      chainId: 56,
      decimals: 18,
    },
    BUSD: {
      name: 'BUSD Token',
      symbol: 'BUSD',
      address: '0xe9e7CEA3DedcA5984780Bafc599bD69ADd087D56',
      chainId: 56,
      decimals: 18,
    },
    USDC: {
      name: 'USD Coin',
      symbol: 'USDC',
      address: '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d',
      chainId: 56,
      decimals: 18,
    },
    USDT: {
      name: 'Tether USD',
      symbol: 'USDT',
      address: '0x55d398326f99059fF775485246999027B3197955',
      chainId: 56,
      decimals: 18,
    },
    THE: {
      name: 'THENA',
      symbol: 'THE',
      address: '0xF4C8E32EaDEC4BFe97E0F595AdD0f4450a863a11',
      chainId: 56,
      decimals: 18,
    },
    FRAX: {
      name: 'FRAX',
      symbol: 'FRAX',
      address: '0x90c97f71e18723b0cf0dfa30ee176ab653e89f40',
      chainId: 56,
      decimals: 18,
    },
    BNBx: {
      name: 'Liquid Staking BNB',
      symbol: 'BNBx',
      address: '0x1bdd3cf7f79cfb8edbb955f20ad99211551ba275',
      chainId: 56,
      decimals: 18,
    },
    ankrBNB: {
      name: 'Ankr Reward Bearing BNB',
      symbol: 'ankrBNB',
      address: '0x52F24a5e03aee338Da5fd9Df68D2b6FAe1178827',
      chainId: 56,
      decimals: 18,
    },
    stkBNB: {
      name: 'Staked BNB',
      symbol: 'stkBNB',
      address: '0xc2e9d07f66a89c44062459a47a0d2dc038e4fb16',
      chainId: 56,
      decimals: 18,
    },
    ETH: {
      name: 'Ethereum Token',
      symbol: 'ETH',
      address: '0x2170Ed0880ac9A755fd29B2688956BD959F933F8',
      chainId: 56,
      decimals: 18,
    },
    'USD+': {
      name: 'USD+',
      symbol: 'USD+',
      address: '0xe80772eaf6e2e18b651f160bc9158b2a5cafca65',
      chainId: 56,
      decimals: 6,
    },
  },
  [opBNB.id]: {
    BNB: {
      name: 'Wrapped BNB',
      symbol: 'WBNB',
      address: '0x4200000000000000000000000000000000000006',
      chainId: 204,
      decimals: 18,
    },
    USDT: {
      name: 'Tether USD',
      symbol: 'USDT',
      address: '0x9e5aac1ba1a2e6aed6b32689dfcf62a509ca96f3',
      chainId: 204,
      decimals: 18,
    },
    ETH: {
      name: 'Ethereum Token',
      symbol: 'ETH',
      address: '0xe7798f023fc62146e8aa1b36da45fb70855a77ea',
      chainId: 204,
      decimals: 18,
    },
    BTCB: {
      name: 'BTCB Token',
      symbol: 'BTCB',
      address: '0x7c6b91d9be155a6db01f749217d76ff02a7227f2',
      chainId: 204,
      decimals: 18,
    },
  },
  [linea.id]: {
    ETH: {
      name: 'Wrapped ETH',
      symbol: 'WETH',
      address: '0xe5D7C2a44FfDDf6b295A15c148167daaAf5Cf34f',
      chainId: linea.id,
      decimals: 18,
    },
    USDC: {
      name: 'USDC',
      symbol: 'USDC',
      address: '0x176211869cA2b568f2A7D4EE941E073a821EE1ff',
      chainId: linea.id,
      decimals: 6,
    },
    BUSD: {
      name: 'BUSD',
      symbol: 'BUSD',
      address: '0x7d43AABC515C356145049227CeE54B608342c0ad',
      chainId: linea.id,
      decimals: 18,
    },
    USDT: {
      name: 'USDT',
      symbol: 'USDT',
      address: '0xA219439258ca9da29E9Cc4cE5596924745e12B93',
      chainId: linea.id,
      decimals: 6,
    },
    LYNX: {
      name: 'Lynex Token',
      symbol: 'LYNX',
      address: '0x1a51b19CE03dbE0Cb44C1528E34a7EDD7771E9Af',
      chainId: linea.id,
      decimals: 18,
    },
    wstETH: {
      name: 'Wrapped Staked ETH',
      symbol: 'wstETH',
      address: '0xB5beDd42000b71FddE22D3eE8a79Bd49A568fC8F',
      chainId: linea.id,
      decimals: 18,
    },
    ankrETH: {
      name: 'Ankr ETH',
      symbol: 'ankrETH',
      address: '0x11d8680c7f8f82f623e840130eb06c33d9f90c89',
      chainId: linea.id,
      decimals: 18,
    },
  },
  [zircuit.id]: {
    ETH: {
      name: 'Wrapped ETH',
      symbol: 'WETH',
      address: '0x4200000000000000000000000000000000000006',
      chainId: zircuit.id,
      decimals: 18,
    },
    USDC: {
      name: 'USDC',
      symbol: 'USDC',
      address: '0x3b952c8C9C44e8Fe201e2b26F6B2200203214cfF',
      chainId: zircuit.id,
      decimals: 6,
    },
    USDT: {
      name: 'USDT',
      symbol: 'USDT',
      address: '0x46dDa6a5a559d861c06EC9a95Fb395f5C3Db0742',
      chainId: zircuit.id,
      decimals: 6,
    },
    USDe: {
      name: 'USDe',
      symbol: 'USDe',
      address: '0x5d3a1ff2b6bab83b63cd9ad0787074081a52ef34',
      chainId: zircuit.id,
      decimals: 18,
    },
    wstETH: {
      name: 'Wrapped Staked ETH',
      symbol: 'wstETH',
      address: '0xf0e673Bc224A8Ca3ff67a61605814666b1234833',
      chainId: zircuit.id,
      decimals: 18,
    },
    ZRC: {
      name: 'ZRC',
      symbol: 'ZRC',
      address: '0xfd418e42783382e86ae91e445406600ba144d162',
      chainId: zircuit.id,
      decimals: 18,
    },
    OCX: {
      name: 'Ocelex Token',
      symbol: 'OCX',
      address: '0x58024021Fe3eF613fA76e2f36A3Da97eb1454C36',
      chainId: zircuit.id,
      decimals: 18,
    },
  },
}

export const USDT = {
  [bsc.id]: toToken(routeAssets[bsc.id].USDT),
  [opBNB.id]: toToken(routeAssets[opBNB.id].USDT),
  [linea.id]: toToken(routeAssets[linea.id].USDT),
  [zircuit.id]: toToken(routeAssets[zircuit.id].USDT),
}
const ETH = {
  [bsc.id]: toToken(routeAssets[bsc.id].ETH),
  [opBNB.id]: toToken(routeAssets[opBNB.id].ETH),
  [linea.id]: toToken(routeAssets[linea.id].ETH),
  [zircuit.id]: toToken(routeAssets[zircuit.id].ETH),
}
// const BTCB = {
//   [bsc.id]: toToken(routeAssets[bsc.id].ETH),
//   [opBNB.id]: toToken(routeAssets[opBNB.id].BTCB),
//   // [linea.id]: toToken(routeAssets[linea.id].BTCB),
// }

const USDC = toToken(routeAssets[bsc.id].USDC)
const BUSD = toToken(routeAssets[bsc.id].BUSD)
const FRAX = toToken(routeAssets[bsc.id].FRAX)
const BNBx = toToken(routeAssets[bsc.id].BNBx)
const ankrBNB = toToken(routeAssets[bsc.id].ankrBNB)
const stkBNB = toToken(routeAssets[bsc.id].stkBNB)
const USDPlus = toToken(routeAssets[bsc.id]['USD+'])
const THE = toToken(routeAssets[bsc.id].THE)

const WBNB_ONLY = Object.fromEntries(Object.entries(WBNB).map(([key, value]) => [key, [value]]))

// used to construct intermediary pairs for trading
export const BASES_TO_CHECK_TRADES_AGAINST = {
  [bsc.id]: [...WBNB_ONLY[bsc.id], BUSD, USDC, USDT[bsc.id], ETH[bsc.id], FRAX, BNBx, ankrBNB, stkBNB, THE, USDPlus],
  // [opBNB.id]: [...WBNB_ONLY[opBNB.id], USDT[opBNB.id], ETH[opBNB.id], BTCB[opBNB.id]],
  [linea.id]: [...WBNB_ONLY[linea.id], USDT[linea.id], ETH[linea.id]],
  [zircuit.id]: [...WBNB_ONLY[zircuit.id], USDT[zircuit.id], ETH[zircuit.id]],
}

export const ADDITIONAL_BASES = {}
