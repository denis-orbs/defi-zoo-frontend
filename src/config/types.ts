import { bsc, linea, zircuit } from 'viem/chains'

export const SUPPORTED_CHAIN_IDS: number[] = [bsc.id, linea.id, zircuit.id]
// Helper type: Supported chains
export type SupportedChainIds = (typeof SUPPORTED_CHAIN_IDS)[number]

type ColorScale = {
  50?: string
  100: string
  200: string
  300: string
  400: string
  500: string
  600: string
  700: string
  800: string
  900: string
  950: string
}

type SecondaryColorScale = {
  200: string
  400: string
  600: string
  800: string
}

type GradientColors = {
  start: string
  end: string
}

type SocialColors = {
  discord: string
  telegram: string
  reddit: string
  facebook: string
  instagram: string
}

type BackgroundImage = {
  'custom-gradient': string
}

type TokenConfig = {
  name: string
  address: string
}

type ProjectSocials = {
  twitter: string
  discord: string
  telegram: string
  medium: string
  legalDisclaimer: string
}

export type ProjectConfig = {
  title: string
  token: TokenConfig
  veToken: TokenConfig
  oToken: TokenConfig
  bToken: TokenConfig
  branding: {
    tokenLogo: string
    appUrl: string
    logoUri: string
  }
  homeContent: {
    heroTitle: string
    heroText: string
    heroDesktopBackground: string
    heroMobileBackground?: string
    heroLogo: string
  }
  socials: ProjectSocials
}

export type ProjectConfigs = Record<SupportedChainIds, ProjectConfig>

export type ThemeColors = {
  primary: ColorScale
  secondary: SecondaryColorScale
  tertiary: SecondaryColorScale
  neutral: ColorScale
  success: ColorScale
  warn: ColorScale
  error: ColorScale
  rose: string
  focus: string
  gradient: {
    primary: GradientColors
    secondary: GradientColors
    tertiary: GradientColors
  }
  social: SocialColors
  backgroundImage: BackgroundImage
}

export type ThemeIds = {
  [K in SupportedChainIds as `theme-${K}`]: ThemeColors
}
