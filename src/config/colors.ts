import { createThemes } from 'tw-colors'
import { linea, polygon, tac, unichain, zircuit } from 'viem/chains'

import { injective, injectiveEvmTestnet, plasma, SupportedChainIds } from './chains'

type ColorScale = {
  [_key in 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950]?: string
}

export interface ThemeColors {
  [key: string]: string | Record<string, string>
  primary: ColorScale
  secondary: Pick<ColorScale, 200 | 400 | 600 | 800>
  tertiary: Pick<ColorScale, 200 | 400 | 600 | 800>
  neutral: ColorScale
  success: ColorScale
  warn: ColorScale
  error: ColorScale
  buttonText: string
  rose: string
  focus: string
  social: Record<'discord' | 'telegram' | 'reddit' | 'facebook', string>
}

const sharedColors = {
  success: {
    100: '#EAFAF0',
    200: '#D4F6E2',
    300: '#AAEDC4',
    400: '#7FE3A7',
    500: '#55DA89',
    600: '#2AD16C',
    700: '#22A756',
    800: '#197D41',
    900: '#11542B',
    950: '#082A16',
  },
  warn: {
    100: '#FEFCE6',
    200: '#FDF9CC',
    300: '#FBF299',
    400: '#F9EC66',
    500: '#F7E533',
    600: '#F5DF00',
    700: '#C4B200',
    800: '#938600',
    900: '#625900',
    950: '#312D00',
  },
  error: {
    100: '#312D00',
    200: '#FDD2CC',
    300: '#FBA499',
    400: '#F97766',
    500: '#F74933',
    600: '#F51C00',
    700: '#C41600',
    800: '#931100',
    900: '#620B00',
    950: '#310600',
  },
  social: {
    discord: 'rgba(88, 101, 242, 1)',
    telegram: 'rgba(44, 163, 221, 1)',
    reddit: 'rgba(255, 69, 0, 1)',
    facebook: 'rgba(8, 102, 255, 1)',
  },
}

export const lynexColors: ThemeColors = {
  ...sharedColors,
  primary: {
    100: '#F9E6D5',
    200: '#F4D4B6',
    300: '#EDBB8D',
    400: '#E59C59',
    500: '#DF832F',
    600: '#C9762A',
    700: '#9C5C21',
    800: '#704218',
    900: '#43270E',
    950: '#211407',
  },
  secondary: {
    200: '#f0bfb4',
    400: '#e08875',
    600: '#bf482e',
    800: '#8a1d06',
  },
  tertiary: {
    200: '#e0bc92',
    400: '#f0b36e',
    600: '#df932f',
    800: '#8a5a06',
  },
  neutral: {
    50: '#EEEDEB',
    100: '#DEDAD6',
    200: '#C5BFB8',
    300: '#A49A8F',
    400: '#7A6D5C',
    500: '#594833',
    600: '#50412E',
    700: '#3E3224',
    800: '#2D241A',
    900: '#1B160F',
    950: '#0D0B08',
  },
  buttonText: '#f4f3f2',
  rose: '#FFE4E6',
  focus: '#f9be66',
}

export const ocelexTheme: ThemeColors = {
  ...sharedColors,
  primary: {
    100: '#F5F9CE',
    200: '#EDF5AA',
    300: '#E3EF79',
    400: '#D6E83D',
    500: '#CCE20C',
    600: '#B8CB0B',
    700: '#8F9E08',
    800: '#667106',
    900: '#3D4404',
    950: '#1F2202',
  },
  secondary: {
    200: '#ED00C9',
    400: '#D7E33D',
    600: '#757384',
    800: '#4E0042',
  },
  tertiary: {
    200: '#FAF0F0',
    400: '#B8B6CB',
    600: '#ABB549',
    800: '#cf3a41',
  },
  neutral: {
    50: '#ECECEA',
    100: '#D9D9D6',
    200: '#BCBDB7',
    300: '#96988E',
    400: '#67695A',
    500: '#414331',
    600: '#3B3C2C',
    700: '#2E2F22',
    800: '#212219',
    900: '#14140F',
    950: '#0A0A07',
  },
  buttonText: '#0f0d09',
  rose: '#FFE4E6',
  focus: '#E3EF79',
}

export const catexTheme: ThemeColors = {
  ...sharedColors,
  primary: {
    100: '#FCD9EA',
    200: '#FFAABB',
    300: '#F796C6',
    400: '#F466AC',
    500: '#F14097',
    600: '#D93A88',
    700: '#A92D6A',
    800: '#79204C',
    900: '#48132D',
    950: '#240A17',
  },
  neutral: {
    50: '#EDE7EA',
    100: '#DAD0D5',
    200: '#BFACB5',
    300: '#9C9296',
    400: '#6F6067',
    500: '#4B3841',
    600: '#4A323B',
    700: '#35272E',
    800: '#261C21',
    900: '#171114',
    950: '#0B080A',
  },
  secondary: {
    200: '#FABCDB',
    400: '#F466AC',
    600: '#DD4A8B',
    800: '#7D204C',
  },
  tertiary: {
    200: '#FABCDB',
    400: '#FFAABB',
    600: '#DD4A8B',
    800: '#7D204C',
  },
  buttonText: '#ffffff',
  rose: '#FFE4E6',
  focus: '#F466AC',
}

export const injectiveTheme: ThemeColors = {
  ...sharedColors,
  primary: {
    100: '#DEEBFE',
    200: '#C5DDFD',
    300: '#A3C9FB',
    400: '#79B1F9',
    500: '#589DF8',
    600: '#4F8DDF',
    700: '#3E6EAE',
    800: '#2C4F7C',
    900: '#1A2F4A',
    950: '#0D1825',
  },
  neutral: {
    50: '#F5F7FA',
    100: '#E9EEF4',
    200: '#D2DCE8',
    300: '#B1C1D5',
    400: '#8EA2BC',
    500: '#6B83A3',
    600: '#526882',
    700: '#3E4F64',
    800: '#293545',
    900: '#171E28',
    950: '#0D1219',
  },
  secondary: {
    200: '#C5DDFD',
    400: '#79B1F9',
    600: '#4F8DDF',
    800: '#2C4F7C',
  },
  tertiary: {
    200: '#DEEBFE',
    400: '#A3C9FB',
    600: '#589DF8',
    800: '#3E6EAE',
  },
  buttonText: '#ffffff',
  rose: '#FFE4E6',
  focus: '#79B1F9',
}
export const ionexTheme: ThemeColors = {
  ...sharedColors,
  primary: {
    100: '#E0F7FF', // Very light plasma blue
    200: '#B3EFFF', // Light plasma blue
    300: '#7AE0FF', // Medium plasma blue
    400: '#3CCFFF', // Bright plasma blue
    500: '#00BFFF', // Deep sky blue (primary)
    600: '#00A8E6', // Deeper plasma blue
    700: '#0088CC', // Strong plasma blue
    800: '#0066A3', // Dark plasma blue
    900: '#004477', // Very dark plasma blue
    950: '#002244', // Nearly navy plasma
  },
  secondary: {
    200: '#E6F3FF', // Very light electric blue
    400: '#66C2FF', // Light electric blue
    600: '#0099FF', // Electric blue
    800: '#003D66', // Dark navy
  },
  tertiary: {
    200: '#F0F8FF', // Alice blue (clean, professional)
    400: '#87CEEB', // Sky blue (friendly)
    600: '#4169E1', // Royal blue (premium)
    800: '#191970', // Midnight blue (depth)
  },
  neutral: {
    50: '#F8FAFC', // Almost white with blue hint
    100: '#F1F5F9', // Light cool gray
    200: '#E2E8F0', // Cool light gray
    300: '#CBD5E1', // Medium cool gray
    400: '#94A3B8', // Medium gray with blue tint
    500: '#64748B', // Balanced cool gray
    600: '#475569', // Dark cool gray
    700: '#334155', // Darker cool gray
    800: '#1E293B', // Very dark blue-gray
    900: '#0F172A', // Almost black with blue
    950: '#020617', // Nearly black
  },
  buttonText: '#FFFFFF', // Pure white for contrast
  rose: '#FFE4E6', // Keep standard rose for success
  focus: '#00BFFF', // Plasma blue for focus states
}

// Alternative green theme option
export const ionexGreenTheme: ThemeColors = {
  ...sharedColors,
  primary: {
    100: '#E6FFFA', // Very light electric mint
    200: '#B3FFF0', // Light electric mint
    300: '#7AFFD9', // Medium electric mint
    400: '#3DFFC7', // Bright electric mint
    500: '#00FFB3', // Electric plasma green (primary)
    600: '#00CC8A', // Deep electric mint
    700: '#009966', // Strong plasma green
    800: '#006644', // Dark plasma green
    900: '#003322', // Very dark green
    950: '#001f14', // Forest green depth
  },
  secondary: {
    200: '#E6FFF5', // Very light mint
    400: '#66FF99', // Light electric green
    600: '#00FF66', // Pure electric green
    800: '#003318', // Dark forest
  },
  tertiary: {
    200: '#F0FFF4', // Honeydew (clean)
    400: '#90EE90', // Light green (friendly)
    600: '#32CD32', // Lime green (vibrant)
    800: '#228B22', // Forest green (stable)
  },
  neutral: {
    50: '#F8FDF8', // Very light with green hint
    100: '#F1FBF1', // Light with green tint
    200: '#E8F5E8', // Light gray-green
    300: '#D1E7D1', // Medium light gray-green
    400: '#9CA89C', // Medium gray-green
    500: '#6B7B6B', // Balanced gray-green
    600: '#4A5A4A', // Dark gray-green
    700: '#3A4A3A', // Darker gray-green
    800: '#2A3A2A', // Very dark gray-green
    900: '#1A251A', // Almost black-green
    950: '#0F1A0F', // Nearly black-green
  },
  buttonText: '#FFFFFF',
  rose: '#FFE4E6',
  focus: '#00FFB3',
}

export const snapTheme: ThemeColors = {
  ...sharedColors,
  primary: {
    100: '#200E17',
    200: '#341925',
    300: '#5A2D42',
    400: '#814260',
    500: '#A7567D',
    600: '#CE6B9A',
    700: '#D889AE',
    800: '#E2A6C2',
    900: '#EBC4D7',
    950: '#F5E1EB',
  },
  neutral: {
    50: '#ECF1F7',
    100: '#D8E0EA',
    200: '#E6ECFF',
    300: '#909BA9',
    400: '#7E8096',
    500: '#5B5D72',
    600: '#464963',
    700: '#2F3146',
    800: '#252634',
    900: '#1D1E2A',
    950: '#181823',
  },
  secondary: {
    200: '#FABCDB',
    400: '#D889AE',
    600: '#DD4A8B',
    800: '#7D204C',
  },
  tertiary: {
    200: '#FABCDB',
    400: '#EBC4D7',
    600: '#DD4A8B',
    800: '#7D204C',
  },
  buttonText: '#ffffff',
  rose: '#FFE4E6',
  focus: '#D889AE',
}

export const colorThemes: Record<SupportedChainIds, ThemeColors> = {
  [linea.id]: lynexColors,
  [zircuit.id]: ocelexTheme,
  [polygon.id]: catexTheme,
  [unichain.id]: catexTheme,
  [injective.id]: injectiveTheme,
  [injectiveEvmTestnet.id]: injectiveTheme,
  [plasma.id]: ionexGreenTheme,
  [tac.id]: snapTheme,
}

export type ThemeIds = {
  [_K in SupportedChainIds as `theme-${_K}`]: ThemeColors
}

const mappedColorThemes = Object.entries(colorThemes).reduce(
  (acc, [chainId, theme]) => ({
    ...acc,
    [`theme-${chainId}`]: theme,
  }),
  {},
) as ThemeIds

export const themes = createThemes(mappedColorThemes)
