'use client'

import { memo, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { cn } from '@/lib/utils'
import { ChevronDownIcon, SearchIcon } from '@/svgs'

import Input from '../input'

function VeNFTDropdown({
  className,
  data,
  selected,
  setSelected,
  placeHolder,
  maxHeight = '',
  isLocale = true,
  searchable = true,
}) {
  const [open, setOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const wrapperRef = useRef(null)
  const { t } = useTranslation()

  function handleClick() {
    setOpen(!open)
  }

  useEffect(() => {
    const handler = event => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpen(false)
        setSearchTerm('')
      }
    }

    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const filteredData = data?.filter(item => {
    const label = isLocale && item.label ? t(item.label) : item.label
    return label.toLowerCase().includes(searchTerm.toLowerCase())
  })

  const handleSearchInputClick = e => {
    e.stopPropagation()
  }

  return (
    <div className={cn('relative', className)} ref={wrapperRef} onClick={handleClick}>
      <Input
        classNames={{
          input: cn('cursor-pointer caret-transparent', className),
          wrapper: 'cursor-pointer',
        }}
        type='text'
        val={selected}
        placeholder={placeHolder}
        TrailingIcon={
          <ChevronDownIcon
            className={cn('transform transition-all duration-150 ease-out', open ? 'rotate-180' : 'rotate-0')}
          />
        }
        isLocale={isLocale}
        readOnly
      />

      <div
        className={cn(
          'absolute z-10 mt-2 w-full flex-col items-start justify-start gap-1',
          'rounded-xl border border-neutral-600 bg-neutral-800 shadow-lg',
          'transition-all duration-150 ease-out',
          !open && 'hidden',
        )}
      >
        {searchable && (
          <div className='sticky top-0 w-full space-y-2 border-b border-neutral-600 p-2'>
            <Input
              type='text'
              val={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder={t('Search...')}
              TrailingIcon={<SearchIcon className='h-4 w-4 text-neutral-400' />}
              onClick={handleSearchInputClick}
            />
          </div>
        )}
        <div className={cn('max-h-[300px] w-full overflow-y-auto p-2', maxHeight)}>
          {filteredData?.length > 0 ? (
            filteredData.map((item, idx) => (
              <button
                className={cn(
                  'w-full cursor-pointer rounded-md p-3 text-left text-neutral-300',
                  'hover:bg-neutral-700 hover:text-neutral-50',
                )}
                key={`dropdown-${idx}`}
                onClick={e => {
                  e.stopPropagation()
                  setSelected(item)
                  setOpen(false)
                  setSearchTerm('')
                }}
                type='button'
              >
                <span className='pr-2'>{`${isLocale && item.label ? t(item.label) : item.label}`}</span>
                <br />
                {item?.voting_amount && (
                  <span className='text-xs text-neutral-400'>{`${t('Balance')}: ${item.voting_amount?.toFixed(2)}`}</span>
                )}
              </button>
            ))
          ) : (
            <div className='p-3 text-center text-neutral-400'>{t('No results found')}</div>
          )}
        </div>
      </div>
    </div>
  )
}

export default memo(VeNFTDropdown, (prev, next) => prev.selected === next.selected)
