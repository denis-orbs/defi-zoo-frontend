import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

export interface PeriodLevel {
  value: number
  label: string
}

export const usePeriodLevels = (): PeriodLevel[] => {
  const { t } = useTranslation()

  return useMemo(
    () => [
      {
        value: 0,
        label: t('2 weeks'),
      },
      {
        value: 1,
        label: t('6 months'),
      },
      {
        value: 2,
        label: t('1 year'),
      },
      {
        value: 3,
        label: t('2 years'),
      },
    ],
    [t],
  )
}

// Constants that can be used without translations
export const PERIOD_TIMESTAMPS = {
  TWO_WEEKS: 86400 * 14 * 1000,
  SIX_MONTHS: 86400 * 180 * 1000,
  ONE_YEAR: 86400 * 364 * 1000,
  TWO_YEARS: 86400 * 730 * 1000,
} as const

export type PeriodTimestamp = keyof typeof PERIOD_TIMESTAMPS
