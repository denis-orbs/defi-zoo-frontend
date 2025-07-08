import { linea, polygon, unichain, zircuit } from 'viem/chains'

import { SupportedChainIds } from './chains'

export enum FeatureFlag {
  // Misc Features
  SquidBridge = 'squidBridge',
  Twap = 'twap',
  SwapChart = 'swapChart',
  // Core Features
  PreMining = 'preMining',
  SingleDeposit = 'singleDeposit',
  Pools = 'pools',
  Ido = 'ido',
  Dashboard = 'dashboard',
  Analytics = 'analytics',
  Optimize = 'optimize',
  ProtocolTokenIsLive = 'protocolTokenIsLive',
  Roar2EarnMainNav = 'roar2EarnMainNav',
  // Temp feature flag until we can move over everybody to v2
  V2ManageLiquidity = 'v2ManageLiquidity',
  // Homepage Flags
  showHomepageBannerState = 'showHomepageBannerState',
  ManualStrategy = 'manualStrategy',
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
    [FeatureFlag.Analytics]: true,
    [FeatureFlag.showHomepageBannerState]: true,
    [FeatureFlag.SwapChart]: true,
    [FeatureFlag.ProtocolTokenIsLive]: true,
    [FeatureFlag.ManualStrategy]: true,
  },
  [zircuit.id]: {
    [FeatureFlag.SquidBridge]: false,
    [FeatureFlag.Twap]: false,
    [FeatureFlag.PreMining]: false,
    [FeatureFlag.SingleDeposit]: true,
    [FeatureFlag.Pools]: true,
    [FeatureFlag.Ido]: false,
    [FeatureFlag.Dashboard]: true,
    [FeatureFlag.Analytics]: true,
    [FeatureFlag.showHomepageBannerState]: true,
    [FeatureFlag.SwapChart]: true,
    [FeatureFlag.ProtocolTokenIsLive]: true,
    [FeatureFlag.ManualStrategy]: true,
  },
  [polygon.id]: {
    [FeatureFlag.SquidBridge]: true,
    [FeatureFlag.PreMining]: true,
    [FeatureFlag.SingleDeposit]: false,
    [FeatureFlag.Pools]: false,
    [FeatureFlag.Ido]: false,
    [FeatureFlag.Dashboard]: false,
    [FeatureFlag.Analytics]: false,
    [FeatureFlag.V2ManageLiquidity]: true,
    [FeatureFlag.showHomepageBannerState]: false,
    [FeatureFlag.SwapChart]: false,
    [FeatureFlag.ProtocolTokenIsLive]: false,
    [FeatureFlag.ManualStrategy]: true,
  },
  [unichain.id]: {
    [FeatureFlag.SquidBridge]: false,
    [FeatureFlag.PreMining]: true,
    [FeatureFlag.SingleDeposit]: false,
    [FeatureFlag.Pools]: true,
    [FeatureFlag.Ido]: false,
    [FeatureFlag.Dashboard]: true,
    [FeatureFlag.Analytics]: false,
    [FeatureFlag.V2ManageLiquidity]: false,
    [FeatureFlag.showHomepageBannerState]: false,
    [FeatureFlag.SwapChart]: false,
    [FeatureFlag.ProtocolTokenIsLive]: false,
    [FeatureFlag.Roar2EarnMainNav]: false,
    [FeatureFlag.ManualStrategy]: false,
  },
}

// Helper function to safely check feature flags
export const isFeatureEnabled = (chainId: number, feature: FeatureFlag): boolean => !!FEATURE_FLAGS[chainId]?.[feature]

export default FEATURE_FLAGS
