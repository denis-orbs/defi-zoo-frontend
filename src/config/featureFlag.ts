import { zeroAddress } from 'viem'
import { linea, polygon, unichain, zircuit } from 'viem/chains'

import { injective, injectiveEvmTestnet, SupportedChainIds } from './chains'
import CONTRACTS, { ContractName } from './contracts'

export enum FeatureFlag {
  // Misc Features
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
  Claim = 'claim',
  Airdrop = 'airdrop',
  // Temp feature flag until we can move over everybody to v2
  V2ManageLiquidity = 'v2ManageLiquidity',
  // Homepage Flags
  showHomepageBannerState = 'showHomepageBannerState',
  ManualStrategy = 'manualStrategy',
  Uniswap = 'uniswap',
  // Pools page flags
  ShowAllPoolDetails = 'showAllPoolDetails',
  ShowExtraRewardsColumn = 'showExtraRewardsColumn',
  FlashRedeemer = 'flashRedeemer',
}

const FEATURE_FLAGS: Partial<Record<SupportedChainIds, Partial<Record<FeatureFlag, boolean>>>> = {
  [linea.id]: {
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
    [FeatureFlag.Uniswap]: false,
    [FeatureFlag.ShowAllPoolDetails]: true,
    [FeatureFlag.ShowExtraRewardsColumn]: false,
    [FeatureFlag.FlashRedeemer]: false,
  },
  [zircuit.id]: {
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
    [FeatureFlag.Uniswap]: false,
    [FeatureFlag.ShowAllPoolDetails]: true,
    [FeatureFlag.ShowExtraRewardsColumn]: false,
    [FeatureFlag.FlashRedeemer]: false,
  },
  [polygon.id]: {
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
    [FeatureFlag.Uniswap]: false,
    [FeatureFlag.ShowAllPoolDetails]: true,
    [FeatureFlag.ShowExtraRewardsColumn]: false,
    [FeatureFlag.FlashRedeemer]: false,
  },
  [unichain.id]: {
    [FeatureFlag.PreMining]: true,
    [FeatureFlag.SingleDeposit]: false,
    [FeatureFlag.Pools]: true,
    [FeatureFlag.Ido]: false,
    [FeatureFlag.Dashboard]: true,
    [FeatureFlag.Analytics]: false,
    [FeatureFlag.V2ManageLiquidity]: false,
    [FeatureFlag.showHomepageBannerState]: false,
    [FeatureFlag.SwapChart]: false,
    [FeatureFlag.ProtocolTokenIsLive]: true,
    [FeatureFlag.Roar2EarnMainNav]: false,
    [FeatureFlag.Claim]: true,
    [FeatureFlag.Airdrop]: true,
    [FeatureFlag.ManualStrategy]: false,
    [FeatureFlag.Uniswap]: false,
    [FeatureFlag.ShowAllPoolDetails]: false,
    [FeatureFlag.ShowExtraRewardsColumn]: true,
    [FeatureFlag.FlashRedeemer]: true,
  },
  [injectiveEvmTestnet.id]: {
    [FeatureFlag.Twap]: false,
    [FeatureFlag.PreMining]: false,
    [FeatureFlag.SingleDeposit]: false,
    [FeatureFlag.Pools]: true,
    [FeatureFlag.Ido]: false,
    [FeatureFlag.Dashboard]: true,
    [FeatureFlag.showHomepageBannerState]: false,
    [FeatureFlag.SwapChart]: false,
    [FeatureFlag.ProtocolTokenIsLive]: true,
    [FeatureFlag.ManualStrategy]: true,
  },
  [injective.id]: {
    [FeatureFlag.Twap]: false,
    [FeatureFlag.PreMining]: false,
    [FeatureFlag.SingleDeposit]: false,
    [FeatureFlag.Pools]: true,
    [FeatureFlag.Ido]: false,
    [FeatureFlag.Dashboard]: true,
    [FeatureFlag.showHomepageBannerState]: false,
    [FeatureFlag.SwapChart]: false,
    [FeatureFlag.ProtocolTokenIsLive]: true,
    [FeatureFlag.ManualStrategy]: true,
  },
}

// Helper function to safely check feature flags
export const isFeatureEnabled = (chainId: number, feature: FeatureFlag): boolean => !!FEATURE_FLAGS[chainId]?.[feature]

export const isFlashRedeemerEnabled = (chainId: number): boolean => {
  const normalizedChainId = chainId as SupportedChainIds
  const isEnabled = isFeatureEnabled(normalizedChainId, FeatureFlag.FlashRedeemer)
  const contractAddress = CONTRACTS[ContractName.OTokenFlashRedeemer]?.[normalizedChainId]
  return !!(isEnabled && contractAddress && contractAddress !== zeroAddress)
}

export default FEATURE_FLAGS
