import React from 'react'
import { useTranslation } from 'react-i18next'

import { TextHeading } from '@/components/typography'

export function SearchSeeAll({ onClick, count }) {
  const { t } = useTranslation()

  return (
    <TextHeading
      className='to-gradient-tertiary-end my-4 cursor-pointer bg-gradient-to-r from-primary-600 bg-clip-text text-sm text-transparent'
      onClick={onClick}
    >
      {t('See All Result', {
        value: count,
      })}
    </TextHeading>
  )
}
