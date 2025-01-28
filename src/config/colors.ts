import { createThemes } from 'tw-colors'
import { linea, zircuit } from 'viem/chains'

import { SupportedChainIds } from './chains'

type ColorScale = {
  [_key in 50 | 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900 | 950]?: string
}

type GradientColors = {
  start: string
  end: string
}

export interface ThemeColors {
  [key: string]: string | Record<string, string> | Record<string, GradientColors>
  primary: ColorScale
  secondary: Pick<ColorScale, 200 | 400 | 600 | 800>
  tertiary: Pick<ColorScale, 200 | 400 | 600 | 800>
  neutral: ColorScale
  success: ColorScale
  warn: ColorScale
  error: ColorScale
  rose: string
  focus: string
  gradient: Record<'primary' | 'secondary' | 'tertiary', GradientColors>
  social: Record<'discord' | 'telegram' | 'reddit' | 'facebook' | 'instagram', string>
  backgroundImage: {
    'custom-gradient': string
  }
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
    instagram: 'radial-gradient(circle at 50% 50%, #FFB140 0%, #FF5445 25.59%, #FC2B82 59.9%, #8E40B7 100%)',
  },
}

export const lynexColors: ThemeColors = {
  ...sharedColors,
  primary: {
    100: '#eddac7',
    200: '#e0b892',
    300: '#f2b880',
    400: '#f0ad6e',
    500: '#E18C3D',
    600: '#DF832F',
    700: '#C96A12',
    800: '#b55c09',
    900: '#753b05',
    950: '#522801',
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
    50: '#f4f3f2',
    100: '#edecea',
    200: '#dbd9d5',
    300: '#b7b2ab',
    400: '#948f81',
    500: '#706757',
    600: '#4c402d',
    700: '#3d3324',
    800: '#2e261b',
    900: '#1e1812',
    950: '#0f0d09',
  },
  rose: '#FEE8E6',
  focus: '#f9be66',
  gradient: {
    primary: {
      start: '#ffe186',
      end: '#ffb886',
    },
    secondary: {
      start: 'rgba(220, 114, 0, 0.5)',
      end: 'rgba(255, 101, 66, 0)',
    },
    tertiary: {
      start: '#d0af2a',
      end: '#db5423',
    },
  },
  backgroundImage: {
    'custom-gradient': 'linear-gradient(90deg, #ffaa86 0%, #ffcd86 100%)',
  },
}

export const ocelexTheme: ThemeColors = {
  ...sharedColors,
  primary: {
    100: '#E6F0FF', // Lighter blue
    200: '#CCE20C', // Theme orange
    300: '#D7E33D', // Theme orange light
    400: '#CCE20C',
    500: '#D7E33D', // Blue
    600: '#D7E33D', // Green
    700: '#D7E33D', // Left purple
    800: '#D7E33D', // Right purple
    900: '#141414', // Theme black
    950: '#0f0d09',
  },
  secondary: {
    200: '#ED00C9', // Pink
    400: '#D7E33D', // Purple
    600: '#757384', // Placeholder
    800: '#4E0042', // Box shadow color
  },
  tertiary: {
    200: '#FAF0F0', // Body
    400: '#B8B6CB', // Dim gray
    600: '#ABB549', // Warn
    800: '#cf3a41', // Error
  },
  neutral: {
    50: '#fafafa',
    100: '#f5f5f5',
    200: '#e5e5e5',
    300: '#d4d4d4',
    400: '#a3a3a3',
    500: '#737373',
    600: '#525252',
    700: '#404040',
    800: '#2e2e2e',
    900: '#232323',
    950: '#171717',
  },
  rose: '#FFE4E6',
  focus: '#006cff',
  gradient: {
    primary: {
      start: '#1D023B',
      end: '#17023E',
    },
    secondary: {
      start: 'rgba(29, 2, 59, 0.5)',
      end: 'rgba(23, 2, 62, 0)',
    },
    tertiary: {
      start: '#D7E33D',
      end: '#D7E33D',
    },
  },
  backgroundImage: {
    'custom-gradient': 'linear-gradient(90deg, #1D023B 0%, #17023E 100%)',
  },
}

export const colorThemes: Record<SupportedChainIds, ThemeColors> = {
  [linea.id]: lynexColors,
  [zircuit.id]: ocelexTheme,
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
