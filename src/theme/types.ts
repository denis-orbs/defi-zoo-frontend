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
