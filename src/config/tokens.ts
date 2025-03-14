import { zeroAddress } from 'viem'
import { linea, polygon, zircuit } from 'viem/chains'

import { SupportedChainIds } from '@/config/chains'
import { Asset } from '@/state/assets/types'

// TODO: Remove redundant chainIds, but needs code refactor from previous strategies
// TODO: Remove thena logoURI
export const NATIVE_CURRENCY: Record<SupportedChainIds, Asset> = {
  [linea.id]: {
    name: 'Ethereum',
    symbol: 'ETH',
    chainId: linea.id,
    decimals: 18,
    logoURI: 'https://cdn.thena.fi/assets/ETH.png',
    address: zeroAddress,
    isNative: true,
  },
  [zircuit.id]: {
    name: 'Ethereum',
    symbol: 'ETH',
    chainId: zircuit.id,
    decimals: 18,
    logoURI: 'https://cdn.thena.fi/assets/ETH.png',
    address: zeroAddress,
    isNative: true,
  },
  [polygon.id]: {
    name: 'Matic',
    symbol: 'MATIC',
    chainId: polygon.id,
    decimals: 18,
    logoURI: 'https://cdn.thena.fi/assets/MATIC.png',
    address: zeroAddress,
    isNative: true,
  },
}

export const WRAPPED_NATIVE: Record<SupportedChainIds, Asset> = {
  [linea.id]: {
    name: 'Wrapped Ethereum',
    symbol: 'WETH',
    chainId: linea.id,
    decimals: 18,
    logoURI: 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/main/tokens/assets/WETH.png',
    address: '0xe5d7c2a44ffddf6b295a15c148167daaaf5cf34f',
  },
  [zircuit.id]: {
    name: 'Wrapped Ethereum',
    symbol: 'WETH',
    chainId: zircuit.id,
    decimals: 18,
    logoURI: 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/main/tokens/assets/WETH.png',
    address: '0x4200000000000000000000000000000000000006',
  },
  [polygon.id]: {
    name: 'Wrapped Matic',
    symbol: 'WMATIC',
    chainId: polygon.id,
    decimals: 18,
    logoURI: 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/main/tokens/assets/WMATIC.png',
    address: '0x0d500B1d8E8eF31E21C99d1Db9A6444d3ADf1270',
  },
}

// PROTOCOL TOKENS
// Three protocol tokens. veNFT is defined in contracts.ts
export const PROTOCOL_TOKEN: Record<SupportedChainIds, Asset> = {
  [linea.id]: {
    name: 'Lynx',
    symbol: 'LYNX',
    chainId: linea.id,
    decimals: 18,
    logoURI: 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/refs/heads/main/tokens/assets/LYNX.png',
    address: '0x1a51b19CE03dbE0Cb44C1528E34a7EDD7771E9Af',
  },
  [zircuit.id]: {
    name: 'Ocx',
    symbol: 'OCX',
    chainId: zircuit.id,
    decimals: 18,
    logoURI: 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/ocelex-lists/tokens/assets/OCX.png',
    address: '0x58024021fe3ef613fa76e2f36a3da97eb1454c36',
  },
  // Tether for now
  [polygon.id]: {
    name: 'Catex',
    symbol: 'CTX',
    chainId: polygon.id,
    decimals: 18,
    logoURI: 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/ocelex-lists/tokens/assets/OCX.png',
    address: WRAPPED_NATIVE[polygon.id].address, // '0x2aC6b269e00281FFc0C5F325f324716D888d4790',
  },
}

export const PROTOCOL_BRIBE_TOKEN: Record<SupportedChainIds, Asset> = {
  [linea.id]: {
    name: 'Bribe Vote Escrow Lynex',
    symbol: 'bveLYNX',
    chainId: linea.id,
    decimals: 18,
    logoURI: 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/main/tokens/assets/bveLYNX.png',
    address: '0xe8a4c9b6a2b79fd844c9e3adbc8dc841eece557b',
  },
  [zircuit.id]: {
    name: 'Bribe Vote Escrow Ocelex',
    symbol: 'bveOCX',
    chainId: zircuit.id,
    decimals: 18,
    logoURI: 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/ocelex-lists/tokens/assets/bveOCX.png',
    address: '0x2af315fccbd9dca3a76b704a159a4a80124532df',
  },
  [polygon.id]: {
    name: 'Bribe Vote Escrow Catex',
    symbol: 'bveCTX',
    chainId: polygon.id,
    decimals: 18,
    logoURI: 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/main/tokens/assets/bveCTX.png',
    address: '0x58024021fe3ef613fa76e2f36a3da97eb1454c36',
  },
}

export const PROTOCOL_OPTIONS_TOKEN: Record<SupportedChainIds, Asset> = {
  [linea.id]: {
    name: 'Options Lynex',
    symbol: 'oLYNX',
    chainId: linea.id,
    decimals: 18,
    logoURI: 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/main/tokens/assets/oLYNX.png',
    address: '0x63349ba5e1f71252ecd56e8f950d1a518b400b60',
  },
  [zircuit.id]: {
    name: 'Option Ocelex',
    symbol: 'oOCX',
    chainId: zircuit.id,
    decimals: 18,
    logoURI: 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/ocelex-lists/tokens/assets/oOCX.png',
    address: '0x5b77baa28e134444ca5cbb67e4e5691087ed28fa',
  },
  [polygon.id]: {
    name: 'Option Catex',
    symbol: 'oCTX',
    chainId: polygon.id,
    decimals: 18,
    logoURI: 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/main/tokens/assets/oCTX.png',
    address: '0x58024021fe3ef613fa76e2f36a3da97eb1454c36',
  },
}

export const PROTOCOL_VE_NFT: Record<SupportedChainIds, Asset> = {
  [linea.id]: {
    name: 'veLYNX',
    symbol: 'veLYNX',
    chainId: linea.id,
    decimals: 18,
    logoURI: 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/main/tokens/assets/veLYNX.png',
    address: '0x8D95f56b0Bac46e8ac1d3A3F12FB1E5BC39b4c0c',
  },
  [zircuit.id]: {
    name: 'veOCX',
    symbol: 'veOCX',
    chainId: zircuit.id,
    decimals: 18,
    logoURI: 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/ocelex-lists/tokens/assets/veOCX.png',
    address: '0x652DD05bBD9c7FBF6faF3aE0fCa0F75a1cb233C8',
  },
  [polygon.id]: {
    name: 'veCTX',
    symbol: 'veCTX',
    chainId: polygon.id,
    decimals: 18,
    logoURI: 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/main/tokens/assets/veCTX.png',
    address: '0x58024021fe3ef613fa76e2f36a3da97eb1454c36',
  },
}

// TOKENS FOR ROUTING. All tokens defined in routing will be generated in base routes
// These will not be typesafed so they will be optional. The routing file pulls these tokens to create routing paths
// Stables
export const STABLECOINS: Partial<Record<SupportedChainIds, Record<string, Asset>>> = {
  [linea.id]: {
    USDC: {
      name: 'USDC',
      symbol: 'USDC',
      address: '0x176211869cA2b568f2A7D4EE941E073a821EE1ff',
      chainId: linea.id,
      decimals: 6,
      logoURI: 'https://cdn.thena.fi/assets/USDC.png',
    },
    USDT: {
      name: 'USDT',
      symbol: 'USDT',
      address: '0xA219439258ca9da29E9Cc4cE5596924745e12B93',
      chainId: linea.id,
      decimals: 6,
      logoURI: 'https://cdn.thena.fi/assets/USDT.png',
    },
    BUSD: {
      name: 'BUSD',
      symbol: 'BUSD',
      address: '0x7d43AABC515C356145049227CeE54B608342c0ad',
      chainId: linea.id,
      decimals: 18,
      logoURI: 'https://cdn.thena.fi/assets/BUSD.png',
    },
  },
  [zircuit.id]: {
    USDC: {
      name: 'USDC',
      symbol: 'USDC',
      address: '0x3b952c8C9C44e8Fe201e2b26F6B2200203214cfF',
      chainId: zircuit.id,
      decimals: 6,
      logoURI: 'https://cdn.thena.fi/assets/USDC.png',
    },
    USDT: {
      name: 'USDT',
      symbol: 'USDT',
      address: '0x46dDa6a5a559d861c06EC9a95Fb395f5C3Db0742',
      chainId: zircuit.id,
      decimals: 6,
      logoURI: 'https://cdn.thena.fi/assets/USDT.png',
    },
    USDe: {
      name: 'USDe',
      symbol: 'USDe',
      address: '0x5d3a1ff2b6bab83b63cd9ad0787074081a52ef34',
      chainId: zircuit.id,
      decimals: 18,
      logoURI: 'https://cdn.thena.fi/assets/USDe.png',
    },
  },
  [polygon.id]: {
    USDC: {
      name: 'USDC',
      symbol: 'USDC',
      address: '0x2791bca1f2de4661ed88a30c99a7a9449aa84174',
      chainId: polygon.id,
      decimals: 6,
      logoURI: 'https://cdn.thena.fi/assets/USDC.png',
    },
    DAI: {
      name: 'DAI',
      symbol: 'DAI',
      address: '0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063',
      chainId: polygon.id,
      decimals: 18,
      logoURI: 'https://cdn.thena.fi/assets/DAI.png',
    },
  },
}

// Bluechips
export const BLUECHIPS: Partial<Record<SupportedChainIds, Record<string, Asset>>> = {
  [linea.id]: {
    wstETH: {
      name: 'Wrapped Staked ETH',
      symbol: 'wstETH',
      address: '0xB5beDd42000b71FddE22D3eE8a79Bd49A568fC8F',
      chainId: linea.id,
      decimals: 18,
      logoURI: 'https://cdn.thena.fi/assets/wstETH.png',
    },
    ankrETH: {
      name: 'Ankr ETH',
      symbol: 'ankrETH',
      address: '0x11d8680c7f8f82f623e840130eb06c33d9f90c89',
      chainId: linea.id,
      decimals: 18,
      logoURI: 'https://cdn.thena.fi/assets/ankrETH.png',
    },
  },
  [zircuit.id]: {
    wstETH: {
      name: 'Wrapped Staked ETH',
      symbol: 'wstETH',
      address: '0xf0e673Bc224A8Ca3ff67a61605814666b1234833',
      chainId: zircuit.id,
      decimals: 18,
      logoURI: 'https://cdn.thena.fi/assets/wstETH.png',
    },
    ZRC: {
      name: 'ZRC',
      symbol: 'ZRC',
      address: '0xfd418e42783382e86ae91e445406600ba144d162',
      chainId: zircuit.id,
      decimals: 18,
      logoURI: 'https://cdn.thena.fi/assets/ZRC.png',
    },
  },
  [polygon.id]: {
    WMATIC: {
      name: 'Wrapped Matic',
      symbol: 'WMATIC',
      address: '0x0d500B1d8E8eF31E21C99d1Db9A6444d3ADf1270',
      chainId: polygon.id,
      decimals: 18,
      logoURI: 'https://cdn.thena.fi/assets/WMATIC.png',
    },
    WETH: {
      name: 'Wrapped Ether',
      symbol: 'WETH',
      address: '0x7ceB23fD6bC0adD59E62ac25578270cFf1b9f619',
      chainId: polygon.id,
      decimals: 18,
      logoURI: 'https://cdn.thena.fi/assets/WETH.png',
    },
    WBTC: {
      name: 'Wrapped Bitcoin',
      symbol: 'WBTC',
      address: '0x1BFD67037B42Cf73acF2047067bd4F2C47D9BfD6',
      chainId: polygon.id,
      decimals: 8,
      logoURI: 'https://cdn.thena.fi/assets/WBTC.png',
    },
    AAVE: {
      name: 'Aave',
      symbol: 'AAVE',
      address: '0xD6DF932A45C0f255f85145f286eA0b292B21C90B',
      chainId: polygon.id,
      decimals: 18,
      logoURI: 'https://cdn.thena.fi/assets/AAVE.png',
    },
    UNI: {
      name: 'Uniswap',
      symbol: 'UNI',
      address: '0xb33EaAd8d922B1083446DC23f610c2567fB5180f',
      chainId: polygon.id,
      decimals: 18,
      logoURI: 'https://cdn.thena.fi/assets/UNI.png',
    },
    LINK: {
      name: 'ChainLink Token',
      symbol: 'LINK',
      address: '0x53E0bca35eC356BD5ddDFebbD1Fc0fD03FaBad39',
      chainId: polygon.id,
      decimals: 18,
      logoURI: 'https://cdn.thena.fi/assets/LINK.png',
    },
  },
}
// End routing tokens

// Custom tokens. These can be used one off for chains import directly into the routing file
export const CUSTOM_TOKENS: Partial<Record<SupportedChainIds, Record<string, Asset>>> = {}

// Tax assets for V1. Must config to be compatible
// Not manditory
export const TAX_ASSETS: Partial<Record<SupportedChainIds, string[]>> = {
  [linea.id]: [
    '0x74ccbe53f77b08632ce0cb91d3a545bf6b8e0979',
    '0x8cf881799e3b5ab24271a9b66b6ca2b0e575b1ef',
    '0x5ba62cbdab03ac70652293e5f5f8afc919cffd78',
    '0x889400fB9BDE04BFdf353cC718fED3d6dDcF735F',
  ],
  [zircuit.id]: [],
}

// Add token addresses in lowercase
export const TRENDING_ASSETS: Partial<Record<SupportedChainIds, string[]>> = {
  [linea.id]: [
    '0xe5d7c2a44ffddf6b295a15c148167daaaf5cf34f',
    '0x1a51b19ce03dbe0cb44c1528e34a7edd7771e9af',
    '0x176211869ca2b568f2a7d4ee941e073a821ee1ff',
  ],
  [zircuit.id]: [
    '0x58024021fe3ef613fa76e2f36a3da97eb1454c36',
    '0x4200000000000000000000000000000000000006',
    '0xa219439258ca9da29e9cc4ce5596924745e12b93',
  ],
}
