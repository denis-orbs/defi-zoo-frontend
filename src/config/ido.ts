import { zeroAddress } from 'viem'
import { linea, polygon, unichain } from 'viem/chains'

import { Asset } from '@/state/assets/types'

import { SupportedChainIds } from './chains'
import { BLUECHIPS, PROTOCOL_TOKEN, STABLECOINS } from './tokens'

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
    title: 'Bravea ($BRV) Public Sale ',
    description:
      'Bravea is pioneering the synthetic DeFi revolution. Secure your $BRV tokens today and gain access to exclusive rewards, staking power, and governance from day one. Be part of the future of DeFi join the movement today.',
    startDate: new Date('2025-10-10T15:00:00Z'),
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
  [unichain.id]: {
    enabled: true,
    title: 'Glee Is The Master ($GITM) Public Sale',
    description: 'Join the GITM token sale to get early access to the native liquidity layer of Unichain.',
    startDate: new Date('2025-06-27T19:15:00Z'),
    saleType: IdoSaleType.PUBLIC,
    bannerImage: 'https://avatars.githubusercontent.com/u/27028219',
    offeringToken: {
      address: '0xCfa170Ec4FD5bB5E324B34D5f2CaD1D8AEc3baEB',
      chainId: unichain.id,
      decimals: 18,
      logoURI: 'https://avatars.githubusercontent.com/u/27028219?s=40&v=4',
      name: 'Glee Is The Master',
      symbol: 'GITM',
    },
    fundraisingToken: BLUECHIPS[unichain.id]?.UNI,
  },
}

// Helper function
export const isIdoEnabled = (chainId: SupportedChainIds): boolean => !!idoConfig[chainId]?.enabled

export const getIdoConfig = (chainId: SupportedChainIds): IdoConfig | undefined =>
  idoConfig[chainId]?.enabled ? idoConfig[chainId] : undefined

export default idoConfig
