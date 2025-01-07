import { linea, zircuit } from 'viem/chains'

import { SupportedChainIds } from '@/config/chains'
import { Asset } from '@/state/assets/types'

export const NATIVE_CURRENCY: Record<SupportedChainIds, Asset> = {
  [linea.id]: {
    name: 'Ethereum',
    symbol: 'ETH',
    chainId: linea.id,
    decimals: 18,
    logoURI: 'https://cdn.thena.fi/assets/ETH.png',
    address: '0x0',
  },
  [zircuit.id]: {
    name: 'Ethereum',
    symbol: 'ETH',
    chainId: zircuit.id,
    decimals: 18,
    logoURI: 'https://cdn.thena.fi/assets/ETH.png',
    address: '0x0',
  },
}

export const WRAPPED_NATIVE: Record<SupportedChainIds, Asset> = {
  [linea.id]: {
    name: 'Wrapped Ethereum',
    symbol: 'WETH',
    chainId: linea.id,
    decimals: 18,
    logoURI: 'https://cdn.thena.fi/assets/WETH.png',
    address: '0xe5D7C2a44FfDDf6b295A15c148167daaAf5Cf34f',
  },
  [zircuit.id]: {
    name: 'Wrapped Ethereum',
    symbol: 'WETH',
    chainId: zircuit.id,
    decimals: 18,
    logoURI: 'https://cdn.thena.fi/assets/WETH.png',
    address: '0x4200000000000000000000000000000000000006',
  },
}
