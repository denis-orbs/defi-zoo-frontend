import { useTranslations } from 'next-intl'
import React from 'react'

import { TextHeading } from '@/components/typography'

export function SearchSeeAll({ onClick, count }) {
  const t = useTranslations()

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
