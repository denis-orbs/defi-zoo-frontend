import { linea, polygon, zircuit } from 'viem/chains'

import { SupportedChainIds } from './chains'

export enum FeatureFlag {
  // Misc Features
  SquidBridge = 'squidBridge',
  Twap = 'twap',
  PreMining = 'preMining',
  SingleDeposit = 'singleDeposit',
  Pools = 'pools',
  Ido = 'ido',
  Dashboard = 'dashboard',
}

const FEATURE_FLAGS: Partial<Record<SupportedChainIds, Partial<Record<FeatureFlag, boolean>>>> = {
  [linea.id]: {
    [FeatureFlag.SquidBridge]: true,
    [FeatureFlag.Twap]: true,
    [FeatureFlag.PreMining]: false,
    [FeatureFlag.SingleDeposit]: true,
    [FeatureFlag.Pools]: true,
    [FeatureFlag.Ido]: false,
    [FeatureFlag.Dashboard]: true,
  },
  [zircuit.id]: {
    [FeatureFlag.SquidBridge]: false,
    [FeatureFlag.Twap]: false,
    [FeatureFlag.PreMining]: false,
    [FeatureFlag.SingleDeposit]: true,
    [FeatureFlag.Pools]: true,
    [FeatureFlag.Ido]: false,
    [FeatureFlag.Dashboard]: true,
  },
  [polygon.id]: {
    [FeatureFlag.SquidBridge]: true,
    [FeatureFlag.PreMining]: true,
    [FeatureFlag.SingleDeposit]: false,
    [FeatureFlag.Pools]: false,
    [FeatureFlag.Ido]: true,
    [FeatureFlag.Dashboard]: false,
  },
}

// Helper function to safely check feature flags
export const isFeatureEnabled = (chainId: number, feature: FeatureFlag): boolean => !!FEATURE_FLAGS[chainId]?.[feature]

export default FEATURE_FLAGS
