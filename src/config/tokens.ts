import { zeroAddress } from 'viem'
import { linea, polygon, unichain, zircuit } from 'viem/chains'

import { injective, injectiveEvmTestnet, SupportedChainIds } from '@/config/chains'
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
    name: 'Polygon',
    symbol: 'POL',
    chainId: polygon.id,
    decimals: 18,
    logoURI: 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/main/tokens/assets/POL.png',
    address: zeroAddress,
    isNative: true,
  },
  [unichain.id]: {
    name: 'Unichain',
    symbol: 'ETH',
    chainId: unichain.id,
    decimals: 18,
    logoURI: 'https://cdn.thena.fi/assets/ETH.png',
    address: zeroAddress,
    isNative: true,
  },
  [injectiveEvmTestnet.id]: {
    name: 'Injective',
    symbol: 'INJ',
    chainId: injectiveEvmTestnet.id,
    decimals: 18,
    logoURI: 'https://coin-images.coingecko.com/coins/images/12882/large/Other_200x200.png?1738782212',
    address: zeroAddress,
    isNative: true,
  },
  [injective.id]: {
    name: 'Injective',
    symbol: 'INJ',
    chainId: injective.id,
    decimals: 18,
    logoURI: 'https://coin-images.coingecko.com/coins/images/12882/large/Other_200x200.png?1738782212',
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
    name: 'Wrapped Polygon',
    symbol: 'wPOL',
    chainId: polygon.id,
    decimals: 18,
    logoURI: 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/main/tokens/assets/WPOL.png',
    address: '0x0d500B1d8E8eF31E21C99d1Db9A6444d3ADf1270',
  },
  [unichain.id]: {
    name: 'Wrapped Ethereum',
    symbol: 'WETH',
    chainId: unichain.id,
    decimals: 18,
    logoURI: 'https://raw.githubusercontent.com/Lynexfi/lynex-lists/main/tokens/assets/WETH.png',
    address: '0x4200000000000000000000000000000000000006',
  },
  [injectiveEvmTestnet.id]: {
    name: 'Wrapped Injective',
    symbol: 'wINJ',
    chainId: injectiveEvmTestnet.id,
    decimals: 18,
    logoURI: 'https://coin-images.coingecko.com/coins/images/12882/large/Other_200x200.png?1738782212',
    address: '0x5Ae9B425f58B78e0d5e7e5a7A75c5f5B45d143B7',
  },
  [injective.id]: {
    name: 'Wrapped Injective',
    symbol: 'wINJ',
    chainId: injective.id,
    decimals: 18,
    logoURI: 'https://coin-images.coingecko.com/coins/images/12882/large/Other_200x200.png?1738782212',
    address: '0x0000000088827d2d103ee2d9A6b781773AE03FfB',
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
  [polygon.id]: {
    name: 'Catex',
    symbol: 'CATX',
    eSymbol: 'eCATX',
    chainId: polygon.id,
    decimals: 18,
    logoURI: '/projects/catex/tokenLogo.png',
    price: 0.15,
    // This needs to be updated
    address: zeroAddress,
  },
  [unichain.id]: {
    name: 'Catex',
    symbol: 'CATX',
    eSymbol: 'eCATX',
    chainId: unichain.id,
    decimals: 18,
    logoURI: '/projects/catex/tokenLogo.png',
    price: 0.15,
    // This needs to be updated
    address: '0x756ee6857F915A2b5366F2Ef56d8D13857aef8ad',
  },
  [injectiveEvmTestnet.id]: {
    name: 'Pumex',
    symbol: 'PUMX',
    eSymbol: 'ePUMX',
    chainId: injectiveEvmTestnet.id,
    decimals: 18,
    logoURI: '/projects/pumex/tokenLogo.png',
    price: 0.15,
    // This needs to be updated
    address: '0xeD0094eE59492cB08A5602Eb8275acb00FFb627d',
  },
  [injective.id]: {
    name: 'Pumex',
    symbol: 'PMX',
    eSymbol: 'ePMX',
    chainId: injective.id,
    decimals: 18,
    logoURI: '/projects/pumex/tokenLogo.png',
    price: 0.15,
    address: '0x5d5D7Cb09d84024733A9433F54ceDe312ae52832',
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
    symbol: 'bveCATX',
    chainId: polygon.id,
    decimals: 18,
    logoURI: '/projects/catex/bribeToken.png',
    address: zeroAddress,
  },
  [unichain.id]: {
    name: 'Bribe Vote Escrow Catex',
    symbol: 'bveCATX',
    chainId: unichain.id,
    decimals: 18,
    logoURI: '/projects/catex/bribeToken.png',
    address: '0x7169a1874d4716094bdcE1b86a5cd00212CA1319',
  },
  [injectiveEvmTestnet.id]: {
    name: 'Bribe Vote Escrow Pumex',
    symbol: 'bvePUMX',
    chainId: injectiveEvmTestnet.id,
    decimals: 18,
    logoURI: '/projects/pumex/bribeToken.png',
    address: '0x239a769681Aa0D14eF8349F999800E819dDBdA63',
  },
  [injective.id]: {
    name: 'Bribe Vote Escrow Pumex',
    symbol: 'bvePMX',
    chainId: injective.id,
    decimals: 18,
    logoURI: '/projects/pumex/bribeToken.png',
    address: '0x1FF016D4081D6f6845d7c3C93C7Cfd9D7A8474c9',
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
    symbol: 'oCATX',
    chainId: polygon.id,
    decimals: 18,
    logoURI: '/projects/catex/optionsToken.png',
    address: zeroAddress,
  },
  [unichain.id]: {
    name: 'Option Catex',
    symbol: 'oCATX',
    chainId: unichain.id,
    decimals: 18,
    logoURI: '/projects/catex/optionsToken.png',
    address: '0xeD67a6CbF4b9f3D0D818E158F5E7f4dFB3166783',
  },
  [injectiveEvmTestnet.id]: {
    name: 'Option Pumex',
    symbol: 'oPUMX',
    chainId: injectiveEvmTestnet.id,
    decimals: 18,
    logoURI: '/projects/pumex/optionsToken.png',
    address: '0xCe5e886C7456FcBc55E9F0C67C9aE741e56D70e3',
  },
  [injective.id]: {
    name: 'Option Pumex',
    symbol: 'oPMX',
    chainId: injective.id,
    decimals: 18,
    logoURI: '/projects/pumex/optionsToken.png',
    address: '0xE45e76a61526fd63A15d15f43f7092B92b2c2b01',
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
    name: 'veCATX',
    symbol: 'veCATX',
    chainId: polygon.id,
    decimals: 18,
    logoURI: '/projects/catex/veNft.png',
    address: zeroAddress,
  },
  [unichain.id]: {
    name: 'veCATX',
    symbol: 'veCATX',
    chainId: unichain.id,
    decimals: 18,
    logoURI: '/projects/catex/veNft.png',
    address: '0xED2Da3D07E1dB61672cb6d74d9aA0bf4A89c8038',
  },
  [injectiveEvmTestnet.id]: {
    name: 'vePUMX',
    symbol: 'vePUMX',
    chainId: injectiveEvmTestnet.id,
    decimals: 18,
    logoURI: '/projects/pumex/veNft.png',
    address: '0x3AeC8e6cae07D536b495Ad3Aaa82356612804408',
  },
  [injective.id]: {
    name: 'vePMX',
    symbol: 'vePMX',
    chainId: injective.id,
    decimals: 18,
    logoURI: '/projects/pumex/veNft.png',
    address: '0xB0993DC4A04E71712f32D3D22B25EBFB25031680',
  },
}

export const PROTOCOL_EARLY_TOKEN: Record<SupportedChainIds, Asset> = {
  [linea.id]: {
    name: 'Early Catex',
    symbol: 'eCATX',
    chainId: unichain.id,
    decimals: 18,
    logoURI: '/projects/catex/earlyToken.png',
    address: zeroAddress,
  },
  [zircuit.id]: {
    name: 'Early Catex',
    symbol: 'eCATX',
    chainId: unichain.id,
    decimals: 18,
    logoURI: '/projects/catex/earlyToken.png',
    address: zeroAddress,
  },
  [polygon.id]: {
    name: 'Early Catex',
    symbol: 'eCATX',
    chainId: unichain.id,
    decimals: 18,
    logoURI: '/projects/catex/earlyToken.png',
    address: zeroAddress,
  },
  [unichain.id]: {
    name: 'Early Catex',
    symbol: 'eCATX',
    chainId: unichain.id,
    decimals: 18,
    price: 0.04,
    logoURI: '/projects/catex/tokenLogo.png',
    address: '0x2222C569387b2A98fE1A9350F2caCDe918910EE4',
  },
  [injectiveEvmTestnet.id]: {
    name: 'vePUMX',
    symbol: 'vePUMX',
    chainId: injectiveEvmTestnet.id,
    decimals: 18,
    logoURI: '/projects/pumex/veNft.png',
    address: '0x3AeC8e6cae07D536b495Ad3Aaa82356612804408',
  },
  [injective.id]: {
    name: 'ePMX',
    symbol: 'ePMX',
    chainId: injective.id,
    decimals: 18,
    logoURI: '/projects/pumex/veNft.png',
    address: zeroAddress,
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
      address: '0x3c499c542cef5e3811e1192ce70d8cc03d5c3359',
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
    USDT: {
      name: 'USDT',
      symbol: 'USDT',
      address: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F',
      chainId: polygon.id,
      decimals: 6,
      logoURI: 'https://cdn.thena.fi/assets/USDT.png',
    },
  },
  [unichain.id]: {
    USDC: {
      name: 'USDC',
      symbol: 'USDC',
      address: '0x078D782b760474a361dDA0AF3839290b0EF57AD6',
      chainId: unichain.id,
      decimals: 6,
      logoURI: 'https://cdn.thena.fi/assets/USDC.png',
    },
    DAI: {
      name: 'DAI',
      symbol: 'DAI',
      address: '0x20CAb320A855b39F724131C69424240519573f81',
      chainId: unichain.id,
      decimals: 18,
      logoURI: 'https://cdn.thena.fi/assets/DAI.png',
    },
    USDT: {
      name: 'USDT',
      symbol: 'USDT',
      address: '0x9151434b16b9763660705744891fa906f660ecc5',
      chainId: unichain.id,
      decimals: 6,
      logoURI: 'https://cdn.thena.fi/assets/USDT.png',
    },
  },
  [injectiveEvmTestnet.id]: {
    USDC: {
      name: 'USDC',
      symbol: 'USDC',
      address: '0x1d4403F5Ac128dAF548C5ba707D1047b475fDAd2',
      chainId: injectiveEvmTestnet.id,
      decimals: 6,
      logoURI: 'https://cdn.thena.fi/assets/USDC.png',
    },
    DAI: {
      name: 'DAI',
      symbol: 'DAI',
      address: '0x510B9d0E74480aF149737482884b4aAa82C1A714',
      chainId: injectiveEvmTestnet.id,
      decimals: 18,
      logoURI: 'https://cdn.thena.fi/assets/DAI.png',
    },
    USDT: {
      name: 'USDT',
      symbol: 'USDT',
      address: '0xE83c1acd1c9cc3780D0a560E36DCCAA236B86412',
      chainId: injectiveEvmTestnet.id,
      decimals: 6,
      logoURI: 'https://cdn.thena.fi/assets/USDT.png',
    },
  },
  [injective.id]: {
    USDT: {
      name: 'USDT',
      symbol: 'USDT',
      address: '0x88f7F2b685F9692caf8c478f5BADF09eE9B1Cc13',
      chainId: injective.id,
      decimals: 6,
      logoURI: 'https://cdn.thena.fi/assets/USDT.png',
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
  [injectiveEvmTestnet.id]: {
    WBTC: {
      name: 'WBTC',
      symbol: 'WBTC',
      address: '0x2933E59C3BC8defC709BC3995C4887D0f1083483',
      chainId: injectiveEvmTestnet.id,
      decimals: 8,
      logoURI: 'https://cdn.thena.fi/assets/WBTC.png',
    },
  },
  [injective.id]: {},
  [unichain.id]: {
    UNI: {
      name: 'Uniswap',
      symbol: 'UNI',
      address: '0x8f187aA05619a017077f5308904739877ce9eA21',
      chainId: unichain.id,
      decimals: 18,
      logoURI: 'https://assets.coingecko.com/coins/images/12504/large/uniswap-logo.png?1720676669',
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
    '0xb171ef5cd8d320d52f257924a0e0d41e6f5c40d9',
  ],
  [zircuit.id]: [],
}

// Add token addresses in lowercase
export const TRENDING_ASSETS: Partial<Record<SupportedChainIds, string[]>> = {
  [linea.id]: [
    '0xe5d7c2a44ffddf6b295a15c148167daaaf5cf34f',
    '0x1a51b19ce03dbe0cb44c1528e34a7edd7771e9af',
    '0x176211869ca2b568f2a7d4ee941e073a821ee1ff',
    '0x1789e0043623282d5dcc7f213d703c6d8bafbb04',
  ],
  [zircuit.id]: [
    '0x58024021fe3ef613fa76e2f36a3da97eb1454c36',
    '0x4200000000000000000000000000000000000006',
    '0xa219439258ca9da29e9cc4ce5596924745e12b93',
  ],
  [polygon.id]: [
    '0x7ceb23fd6bc0add59e62ac25578270cff1b9f619',
    '0xb33eaad8d922b1083446dc23f610c2567fb5180f',
    '0x2f6f07cdcf3588944bf4c42ac74ff24bf56e7590',
  ],
  [unichain.id]: [
    '0x4200000000000000000000000000000000000006',
    '0x078d782b760474a361dda0af3839290b0ef57ad6',
    '0x8f187aa05619a017077f5308904739877ce9ea21',
    '0x756ee6857f915a2b5366f2ef56d8d13857aef8ad',
  ],
}
