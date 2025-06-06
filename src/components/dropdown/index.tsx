'use client'

import React, { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { SortOption } from '@/components/table/SortOption'
import { cn } from '@/lib/utils'
import { ChevronDownIcon, SearchIcon } from '@/svgs'

import Input from '../input'

interface DropdownProps {
  className?: string
  listClassNames?: string
  data: SortOption[]
  selected: string
  setSelected: (_value: SortOption) => void
  placeHolder: string
  isLocale?: boolean
  searchable?: boolean
}

function Dropdown({
  className,
  listClassNames,
  data,
  selected,
  setSelected,
  placeHolder,
  isLocale = true,
  searchable = false,
}: DropdownProps) {
  const [open, setOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const wrapperRef = useRef<HTMLDivElement>(null)
  const { t } = useTranslation()

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setOpen(false)
        setSearchTerm('')
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [wrapperRef])

  const filteredData = data.filter(item => {
    const label = isLocale && item.label ? t(item.label) : item.label
    return label.toLowerCase().includes(searchTerm.toLowerCase())
  })

  const handleMainInputClick = (e: React.MouseEvent<HTMLInputElement>) => {
    e.stopPropagation()
    setOpen(!open)
  }

  const handleSearchInputClick = (e: React.MouseEvent<HTMLInputElement>) => {
    e.stopPropagation()
  }

  const handleOptionClick = (item: SortOption) => {
    setSelected(item)
    setOpen(false)
    setSearchTerm('')
  }

  return (
    <div className={cn('relative', className)} ref={wrapperRef}>
      <Input
        classNames={{
          input: cn('cursor-pointer caret-transparent', className),
        }}
        type='text'
        val={selected && isLocale ? t(selected) : selected}
        placeholder={placeHolder}
        TrailingIcon={
          <ChevronDownIcon
            className={cn('transform transition-all duration-150 ease-out', open ? 'rotate-180' : 'rotate-0')}
          />
        }
        isLocale={isLocale}
        readOnly
        onClick={handleMainInputClick}
      />
      <div
        className={cn(
          'visible absolute z-10 mt-2 flex w-full flex-col items-start justify-start gap-1',
          'rounded-xl border border-neutral-600 bg-neutral-800 opacity-100 shadow',
          'transition-all duration-150 ease-out',
          !open && 'invisible opacity-0',
          listClassNames,
        )}
      >
        {searchable && (
          <div className='sticky top-0 w-full border-b border-neutral-600 p-2'>
            <Input
              type='text'
              val={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder='Search...'
              TrailingIcon={<SearchIcon className='h-4 w-4 text-neutral-400' />}
              onClick={handleSearchInputClick}
            />
          </div>
        )}
        <div className='max-h-[300px] w-full overflow-y-auto p-2'>
          {filteredData.length > 0 ? (
            filteredData.map((item, idx) => (
              <div
                className={cn(
                  'inline-flex w-full cursor-pointer flex-col items-start justify-center gap-1',
                  'rounded-md p-3 text-neutral-300 transition-all duration-150 ease-out hover:bg-neutral-700 hover:text-neutral-50',
                )}
                key={`dropdown-${idx}`}
                onClick={() => handleOptionClick(item)}
              >
                <p>{isLocale && item.label ? t(item.label) : item.label}</p>
              </div>
            ))
          ) : (
            <div className='p-3 text-center text-neutral-400'>No results found</div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Dropdown
