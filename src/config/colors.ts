import { createThemes } from 'tw-colors'
import { linea, polygon, unichain, zircuit } from 'viem/chains'

import { injective, injectiveEvmTestnet, SupportedChainIds } from './chains'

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

export const colorThemes: Record<SupportedChainIds, ThemeColors> = {
  [linea.id]: lynexColors,
  [zircuit.id]: ocelexTheme,
  [polygon.id]: catexTheme,
  [unichain.id]: catexTheme,
  [injective.id]: injectiveTheme,
  [injectiveEvmTestnet.id]: injectiveTheme,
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
