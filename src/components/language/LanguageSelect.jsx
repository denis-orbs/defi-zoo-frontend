'use client'

import i18n from 'i18next'
import { useEffect, useRef, useState } from 'react'

import { cn } from '@/lib/utils'
import { ChevronDownIcon } from '@/svgs'

const languages = [
  { code: 'en', label: 'EN', img: '/images/en.png' },
  { code: 'zh', label: '中文', img: '/images/zh.png' },
]

export function LanguageSelect() {
  const [open, setOpen] = useState(false)
  const wrapperRef = useRef(null)
  const currentLang = i18n.language || 'en'
  const selected = languages.find(l => l.code === currentLang) || languages[0]

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [wrapperRef])

  return (
    <div className={cn('relative hidden lg:block')} ref={wrapperRef}>
      <div
        className='container-round flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-700 bg-neutral-700 py-3 pl-3 pr-4 lg:pl-1.5 lg:pr-2.5 xl:pl-3 xl:pr-4'
        onClick={() => setOpen(!open)}
      >
        <span className='font-semibold'>{selected.label}</span>
        <ChevronDownIcon
          className={cn('transfrom h-5 w-5 transition-all duration-150 ease-out', open ? 'rotate-180' : 'rotate-0')}
        />
      </div>
      <div
        className={cn(
          'visible absolute right-0 z-10 mt-2 flex-col items-start justify-start gap-1',
          'rounded-xl border border-neutral-600 bg-neutral-800 p-2 opacity-100 shadow',
          'transition-all duration-150 ease-out',
          !open && 'invisible opacity-0',
        )}
      >
        {languages.map((item, idx) => (
          <div
            className={cn(
              'inline-flex w-full cursor-pointer flex-col items-start justify-center gap-1',
              'rounded-md p-3 text-neutral-300 transition-all duration-150 ease-out hover:bg-neutral-700 hover:text-neutral-50',
            )}
            key={`lang-${idx}`}
            onClick={() => {
              i18n.changeLanguage(item.code)
              setOpen(false)
            }}
          >
            <div className='flex items-center gap-2'>
              <span className='font-semibold'>{item.label}</span>
              {currentLang === item.code && <div className='h-2 w-2 rounded-full bg-primary-600' />}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function LanguageMobileSelect() {
  const currentLang = i18n.language || 'en'

  return (
    <div className='flex w-full flex-col gap-2'>
      <div className='flex w-full flex-col gap-1 rounded-lg border border-neutral-700 bg-neutral-800 p-2'>
        {languages.map((item, idx) => (
          <div
            className={cn(
              'inline-flex w-full cursor-pointer flex-col items-start justify-center gap-1',
              'rounded-md p-3 text-neutral-300 transition-all duration-150 ease-out hover:bg-neutral-700 hover:text-neutral-50',
            )}
            key={`lang-mobile-${idx}`}
            onClick={() => {
              i18n.changeLanguage(item.code)
            }}
          >
            <div className='flex items-center gap-2'>
              <span className='font-semibold'>{item.label}</span>
              {currentLang === item.code && <div className='h-2 w-2 rounded-full bg-primary-600' />}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
