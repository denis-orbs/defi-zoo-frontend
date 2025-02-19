import { linea, polygon, zircuit } from 'viem/chains'

import { SupportedChainIds } from './chains'

export enum FeatureFlag {
  // Misc Features
  SquidBridge = 'squidBridge',
  Twap = 'twap',
}

const FEATURE_FLAGS: Partial<Record<SupportedChainIds, Partial<Record<FeatureFlag, boolean>>>> = {
  [linea.id]: {
    [FeatureFlag.SquidBridge]: true,
    [FeatureFlag.Twap]: true,
  },
  [zircuit.id]: {
    [FeatureFlag.SquidBridge]: false,
    [FeatureFlag.Twap]: false,
  },
  [polygon.id]: {
    [FeatureFlag.SquidBridge]: true,
  },
}

// Helper function to safely check feature flags
export const isFeatureEnabled = (chainId: number, feature: FeatureFlag): boolean => !!FEATURE_FLAGS[chainId]?.[feature]

export default FEATURE_FLAGS
