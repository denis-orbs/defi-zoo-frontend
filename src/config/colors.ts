import { createThemes } from 'tw-colors'
import { linea, polygon, zircuit } from 'viem/chains'

import { SupportedChainIds } from './chains'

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
  buttonText: '#f4f3f2',
  rose: '#FFE4E6',
  focus: '#f9be66',
}

export const ocelexTheme: ThemeColors = {
  ...sharedColors,
  primary: {
    100: '#E6F0FF',
    200: '#CCE20C',
    300: '#D7E33D',
    400: '#CCE20C',
    500: '#D7E33D',
    600: '#D7E33D',
    700: '#D7E33D',
    800: '#D7E33D',
    900: '#141414',
    950: '#0f0d09',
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
  buttonText: '#0f0d09',
  rose: '#FFE4E6',
  focus: '#006cff',
}

export const catexTheme: ThemeColors = {
  ...sharedColors,
  primary: {
    100: '#F8D9EA',
    200: '#F4AAB3',
    300: '#F796C8',
    400: '#F458A2',
    500: '#F14087',
    600: '#D934B5',
    700: '#A82D5A',
    800: '#793D4C',
    900: '#41323D',
    950: '#240A17',
  },
  secondary: {
    200: '#FD6A6A',
    400: '#F44397',
    600: '#D24A85',
    800: '#4E0042',
  },
  tertiary: {
    200: '#FAF0F0',
    400: '#F44397',
    600: '#D24A85',
    800: '#767DAC',
  },
  neutral: {
    50: '#EDE7EA',
    100: '#DAD0D5',
    200: '#BFACB5',
    300: '#9C8289',
    400: '#8F6067',
    500: '#4B3841',
    600: '#442339',
    700: '#35272E',
    800: '#281C21',
    900: '#171114',
    950: '#0B0B0A',
  },
  buttonText: '#ffffff',
  rose: '#FFE4E6',
  focus: '#006cff',
}

export const colorThemes: Record<SupportedChainIds, ThemeColors> = {
  [linea.id]: lynexColors,
  [zircuit.id]: ocelexTheme,
  [polygon.id]: catexTheme,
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
