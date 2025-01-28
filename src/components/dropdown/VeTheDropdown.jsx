'use client'

import { useTranslations } from 'next-intl'
import React, { memo, useEffect, useRef, useState } from 'react'

import { cn } from '@/lib/utils'
import { CheckCircleIcon, ChevronDownIcon } from '@/svgs'

import Input from '../input'

function VeTheDropdown({
  className,
  data,
  selected,
  setSelected,
  placeHolder,
  isApproved,
  approvedId,
  setApprovedId,
  noSearch = false,
  isLocale = true,
}) {
  const [open, setOpen] = useState(false)
  const wrapperRef = useRef(null)
  const t = useTranslations()

  // Debug logs
  console.log('VeTheDropdown render', {
    open,
    dataLength: data?.length,
    selected,
    isApproved,
  })

  // Simplified click handler without preventDefault
  function handleClick() {
    console.log('Dropdown clicked, current state:', open)
    setOpen(!open)
  }

  // Basic click outside handler
  useEffect(() => {
    const handler = event => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpen(false)
      }
    }

    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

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

      {open && (
        <div
          className={cn(
            'absolute z-50 mt-2 max-h-[400px] w-full flex-col items-start justify-start gap-1 overflow-y-scroll',
            'rounded-xl border border-neutral-600 bg-neutral-800 p-2 shadow-lg',
          )}
        >
          {data?.map((item, idx) => (
            <button
              className={cn(
                'w-full cursor-pointer rounded-md p-3 text-left text-neutral-300',
                'hover:bg-neutral-700 hover:text-neutral-50',
              )}
              key={`dropdown-${idx}`}
              onClick={e => {
                e.stopPropagation()
                console.log('Item clicked:', item)
                setSelected(item)
                setOpen(false)
              }}
              type='button'
            >
              <span className='pr-2'>{`${isLocale && item.label ? t(item.label) : item.label}`}</span>
              <br />
              {item.balance && <span className='text-xs text-neutral-400'>{`veNFT balance: ${item.balance}`}</span>}
            </button>
          ))}

          {!noSearch && (
            <div className='mt-2 border-t border-neutral-600 pt-2' onClick={e => e.stopPropagation()}>
              <Input
                val={approvedId}
                type='number'
                onChange={e => setApprovedId(e.target.value)}
                placeholder='Search'
                TrailingIcon={isApproved ? <CheckCircleIcon /> : null}
              />
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// Simplified memo comparison
export default memo(
  VeTheDropdown,
  (prev, next) => prev.selected === next.selected && prev.approvedId === next.approvedId,
)
