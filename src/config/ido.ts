import { zeroAddress } from 'viem'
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
  startDate?: Date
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
    bannerImage: '/projects/catex/idoBanner.png',
    offeringToken: PROTOCOL_TOKEN[polygon.id],
    fundraisingToken: STABLECOINS[polygon.id]?.USDT,
  },
  [linea.id]: {
    enabled: true,
    title: 'Bravea Token Sale',
    description: 'Join the Bravea token sale to get early access to the native liquidity layer of Linea.',
    startDate: new Date('2025-06-10T15:00:00Z'),
    saleType: IdoSaleType.PUBLIC,
    bannerImage: '/images/bravea-banner.png',
    offeringToken: {
      address: zeroAddress,
      chainId: linea.id,
      decimals: 18,
      logoURI: '/images/bravea-token.png',
      name: 'Bravea',
      symbol: 'BRV',
    },
    fundraisingToken: STABLECOINS[linea.id]?.USDT,
  },
}

// Helper function
export const isIdoEnabled = (chainId: SupportedChainIds): boolean => !!idoConfig[chainId]?.enabled

export const getIdoConfig = (chainId: SupportedChainIds): IdoConfig | undefined =>
  idoConfig[chainId]?.enabled ? idoConfig[chainId] : undefined

export default idoConfig
