import { useTranslations } from 'next-intl'
import React from 'react'

import Toggle from '@/components/toggle'
import { useQuoteSourceSettings } from '@/stateV1/settings/hooks'

export function RouteAggregators() {
  const t = useTranslations()
  const { availableSources, enabledSources, toggleSource, resetToDefault } = useQuoteSourceSettings()

  return (
    <div className='flex w-full flex-col items-start justify-start gap-3'>
      <div className='flex w-full items-center justify-between'>
        <p className='text-lg font-medium'>{t('Route Aggregators')}</p>
        <button type='button' onClick={resetToDefault} className='text-sm text-primary-300 hover:text-primary-200'>
          {t('Reset to Default')}
        </button>
      </div>

      <div className='w-full space-y-2'>
        {availableSources.map(({ source }) => (
          <div key={source} className='flex items-center justify-between rounded-lg bg-neutral-800 p-3'>
            <div className='flex flex-col'>
              <span className='font-medium'>{source}</span>
              {/* <span className='text-sm text-neutral-300'>{t(`${source}Description`)}</span> */}
            </div>
            <Toggle
              className=''
              toggleId={`toggle-${source}`}
              label=''
              checked={enabledSources.includes(source)}
              onChange={() => toggleSource(source)}
            />
          </div>
        ))}
      </div>
    </div>
  )
}
