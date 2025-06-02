import { linea, polygon } from 'viem/chains'

import { Asset } from '@/state/assets/types'

import { SupportedChainIds } from './chains'
import { PROTOCOL_TOKEN, STABLECOINS } from './tokens'

export enum IdoSaleType {
  PUBLIC = 'PUBLIC',
  PRIVATE = 'PRIVATE',
  COMMUNITY = 'COMMUNITY',
  AUCTION = 'AUCTION',
  WHITELIST = 'WHITELIST',
}

export interface IdoConfig {
  enabled: boolean
  title?: string
  description?: string
  saleType?: IdoSaleType
  bannerImage?: string
  offeringToken?: Asset // The token being sold (usually the protocol token)
  fundraisingToken?: Asset // The token used to participate (usually a stablecoin)
}

// Default IDO configuration with all chains having IDO disabled by default
const idoConfig: Partial<Record<SupportedChainIds, IdoConfig>> = {
  [polygon.id]: {
    enabled: true,
    title: 'Catex Token Sale',
    description: 'Join the Catex token sale to get early access to the native liquidity layer of Polygon.',
    saleType: IdoSaleType.PUBLIC,
    // bannerImage: '/projects/catex/ido-banner.png',
    offeringToken: PROTOCOL_TOKEN[polygon.id],
    fundraisingToken: STABLECOINS[polygon.id]?.DAI,
  },
  [linea.id]: {
    enabled: true,
    title: 'Bravea Token Sale',
    description: 'Join the Bravea token sale to get early access to the native liquidity layer of Linea.',
    saleType: IdoSaleType.PUBLIC,
    bannerImage: '/bravea-banner.png',
    offeringToken: {
      address: '0x0000000000000000000000000000000000000000',
      chainId: linea.id,
      decimals: 18,
      logoURI: '/bravea-banner.png',
      name: 'Bravea',
      symbol: 'BRAVEA',
      eSymbol: 'BRAVEA',
    },
    fundraisingToken: STABLECOINS[linea.id]?.USDC,
  },
}

// Helper function
export const isIdoEnabled = (chainId: SupportedChainIds): boolean => !!idoConfig[chainId]?.enabled

export const getIdoConfig = (chainId: SupportedChainIds): IdoConfig | undefined =>
  idoConfig[chainId]?.enabled ? idoConfig[chainId] : undefined

export default idoConfig
