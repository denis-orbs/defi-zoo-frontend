import { createThemes } from 'tw-colors'

import { ThemeColors } from '@/theme/types'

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

// 1. Deep Ocean Theme
export const oceanTheme: ThemeColors = {
  primary: {
    100: '#E6F0FF',
    200: '#B3D1FF',
    300: '#80B3FF',
    400: '#4D94FF',
    500: '#1A75FF',
    600: '#0052CC',
    700: '#003D99',
    800: '#002966',
    900: '#001433',
    950: '#000D1A',
  },
  secondary: {
    200: '#B3E6E6',
    400: '#66CCCC',
    600: '#339999',
    800: '#006666',
  },
  tertiary: {
    200: '#B3CCFF',
    400: '#809FFF',
    600: '#4D73FF',
    800: '#1A46FF',
  },
  neutral: {
    50: '#F5F7FA',
    100: '#E4E7EB',
    200: '#CBD2D9',
    300: '#9AA5B1',
    400: '#7B8794',
    500: '#616E7C',
    600: '#52606D',
    700: '#3E4C59',
    800: '#323F4B',
    900: '#1F2933',
    950: '#151D24',
  },
  success: sharedColors.success,
  warn: sharedColors.warn,
  error: sharedColors.error,
  social: sharedColors.social,
  rose: '#FFE4E6',
  focus: '#3B82F6',
  gradient: {
    primary: {
      start: '#1A75FF',
      end: '#00C6FF',
    },
    secondary: {
      start: 'rgba(26, 117, 255, 0.5)',
      end: 'rgba(0, 198, 255, 0)',
    },
    tertiary: {
      start: '#0052CC',
      end: '#339999',
    },
  },
  backgroundImage: {
    'custom-gradient': 'linear-gradient(90deg, #1A75FF 0%, #00C6FF 100%)',
  },
}

// 2. Forest Emerald Theme
export const forestTheme: ThemeColors = {
  primary: {
    100: '#E6F5EC',
    200: '#C3E6D1',
    300: '#9FD7B6',
    400: '#7CC89B',
    500: '#58B980',
    600: '#3FA065',
    700: '#2E774B',
    800: '#1E4F32',
    900: '#0F2719',
    950: '#071310',
  },
  secondary: {
    200: '#D1E6C3',
    400: '#A3C986',
    600: '#75AC49',
    800: '#476B2D',
  },
  tertiary: {
    200: '#E6D1C3',
    400: '#C9A386',
    600: '#AC7549',
    800: '#6B472D',
  },
  neutral: {
    50: '#F8FAF8',
    100: '#EDF2ED',
    200: '#D5E2D5',
    300: '#B3C9B3',
    400: '#92AF92',
    500: '#719571',
    600: '#577B57',
    700: '#406140',
    800: '#2A472A',
    900: '#152E15',
    950: '#0A170A',
  },
  success: sharedColors.success,
  warn: sharedColors.warn,
  error: sharedColors.error,
  social: sharedColors.social,
  rose: '#FFE4E6',
  focus: '#58B980',
  gradient: {
    primary: {
      start: '#58B980',
      end: '#3FA065',
    },
    secondary: {
      start: 'rgba(88, 185, 128, 0.5)',
      end: 'rgba(63, 160, 101, 0)',
    },
    tertiary: {
      start: '#2E774B',
      end: '#75AC49',
    },
  },
  backgroundImage: {
    'custom-gradient': 'linear-gradient(90deg, #58B980 0%, #3FA065 100%)',
  },
}

// 3. Royal Purple Theme
export const royalTheme: ThemeColors = {
  primary: {
    100: '#F3E8FF',
    200: '#E4D0FF',
    300: '#D1B1FF',
    400: '#BD93FF',
    500: '#A875FF',
    600: '#9457FF',
    700: '#7E3AFF',
    800: '#6B1DFF',
    900: '#5700FF',
    950: '#4400CC',
  },
  secondary: {
    200: '#FFE4D0',
    400: '#FFB980',
    600: '#FF8F30',
    800: '#CC6000',
  },
  tertiary: {
    200: '#D0FFED',
    400: '#80FFD1',
    600: '#30FF9F',
    800: '#00CC6B',
  },
  neutral: {
    50: '#F8F7FC',
    100: '#F0EEFA',
    200: '#E2DDF5',
    300: '#C5BEE8',
    400: '#A79EDB',
    500: '#8A7ECE',
    600: '#6D5EC1',
    700: '#5647A6',
    800: '#413582',
    900: '#2B235D',
    950: '#161133',
  },
  success: sharedColors.success,
  warn: sharedColors.warn,
  error: sharedColors.error,
  social: sharedColors.social,
  rose: '#FFE6F7',
  focus: '#A875FF',
  gradient: {
    primary: {
      start: '#A875FF',
      end: '#FF8F30',
    },
    secondary: {
      start: 'rgba(168, 117, 255, 0.5)',
      end: 'rgba(255, 143, 48, 0)',
    },
    tertiary: {
      start: '#7E3AFF',
      end: '#30FF9F',
    },
  },
  backgroundImage: {
    'custom-gradient': 'linear-gradient(90deg, #A875FF 0%, #FF8F30 100%)',
  },
}

// 4. Crimson Theme
export const crimsonTheme: ThemeColors = {
  primary: {
    100: '#FFE8E8',
    200: '#FFD1D1',
    300: '#FFB4B4',
    400: '#FF9797',
    500: '#FF7A7A',
    600: '#FF5D5D',
    700: '#FF4040',
    800: '#FF2323',
    900: '#FF0606',
    950: '#CC0000',
  },
  secondary: {
    200: '#FFE8D1',
    400: '#FFB980',
    600: '#FF8A30',
    800: '#CC5B00',
  },
  tertiary: {
    200: '#D1FFE8',
    400: '#80FFB9',
    600: '#30FF8A',
    800: '#00CC5B',
  },
  neutral: {
    50: '#FCF7F7',
    100: '#FAF0F0',
    200: '#F5E2E2',
    300: '#E8C5C5',
    400: '#DBA7A7',
    500: '#CE8A8A',
    600: '#C16D6D',
    700: '#A65656',
    800: '#824141',
    900: '#5D2B2B',
    950: '#331616',
  },
  success: sharedColors.success,
  warn: sharedColors.warn,
  error: sharedColors.error,
  social: sharedColors.social,
  rose: '#FFE6E6',
  focus: '#FF7A7A',
  gradient: {
    primary: {
      start: '#FF7A7A',
      end: '#FF8A30',
    },
    secondary: {
      start: 'rgba(255, 122, 122, 0.5)',
      end: 'rgba(255, 138, 48, 0)',
    },
    tertiary: {
      start: '#FF4040',
      end: '#30FF8A',
    },
  },
  backgroundImage: {
    'custom-gradient': 'linear-gradient(90deg, #FF7A7A 0%, #FF8A30 100%)',
  },
}

// 5. Golden Sunset Theme
export const sunsetTheme: ThemeColors = {
  primary: {
    100: '#FFF3E0',
    200: '#FFE0B2',
    300: '#FFCC80',
    400: '#FFB74D',
    500: '#FFA726',
    600: '#FF9800',
    700: '#FB8C00',
    800: '#F57C00',
    900: '#EF6C00',
    950: '#E65100',
  },
  secondary: {
    200: '#FFCCBC',
    400: '#FF8A65',
    600: '#FF5722',
    800: '#D84315',
  },
  tertiary: {
    200: '#FFF9C4',
    400: '#FFF176',
    600: '#FDD835',
    800: '#F9A825',
  },
  neutral: {
    50: '#FDFBF6',
    100: '#FAF6ED',
    200: '#F5EDDB',
    300: '#E8DAB7',
    400: '#DBC694',
    500: '#CEB271',
    600: '#C19E4E',
    700: '#A6833D',
    800: '#82672F',
    900: '#5D4A22',
    950: '#332813',
  },
  success: sharedColors.success,
  warn: sharedColors.warn,
  error: sharedColors.error,
  social: sharedColors.social,
  rose: '#FFF0E6',
  focus: '#FFA726',
  gradient: {
    primary: {
      start: '#FFA726',
      end: '#FF5722',
    },
    secondary: {
      start: 'rgba(255, 167, 38, 0.5)',
      end: 'rgba(255, 87, 34, 0)',
    },
    tertiary: {
      start: '#FB8C00',
      end: '#FDD835',
    },
  },
  backgroundImage: {
    'custom-gradient': 'linear-gradient(90deg, #FFA726 0%, #FF5722 100%)',
  },
}

export const colorThemes = {
  lynex: lynexColors,
  ocean: oceanTheme,
  forest: forestTheme,
  royal: royalTheme,
  crimson: crimsonTheme,
  sunset: sunsetTheme,
}

export const themes = createThemes(colorThemes)
