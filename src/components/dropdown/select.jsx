'use client'

import React, { useEffect, useRef, useState } from 'react'

import { cn } from '@/lib/utils'
import { ChevronDownIcon } from '@/svgs'

import Input from '../input'

function Select({ className, options, selected, setSelected, placeholder }) {
  const [open, setOpen] = useState(false)
  const wrapperRef = useRef(null)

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
    <div className={cn('relative', className)} ref={wrapperRef}>
      <Input
        classNames={{
          input: cn('cursor-pointer caret-transparent', className),
        }}
        type='text'
        value={options.find(opt => opt.value === selected)?.label || ''}
        onClick={() => setOpen(!open)}
        placeholder={placeholder}
        TrailingIcon={
          <ChevronDownIcon
            className={cn('transfrom transition-all duration-150 ease-out', open ? 'rotate-180' : 'rotate-0')}
          />
        }
        readOnly
      />
      <div
        className={cn(
          'visible absolute z-10 mt-2 max-h-[280px] w-full flex-col items-start justify-start gap-1 overflow-auto',
          'rounded-xl border border-neutral-600 bg-neutral-800 p-2 opacity-100 shadow',
          'transition-all duration-150 ease-out',
          !open && 'invisible opacity-0',
          className,
        )}
      >
        {options.map((option, idx) => (
          <div
            className={cn(
              'flex w-full cursor-pointer items-center gap-3',
              'rounded-md p-3 text-neutral-300 transition-all duration-150 ease-out hover:bg-neutral-700 hover:text-neutral-50',
              selected === option.value && 'bg-neutral-700 text-neutral-50',
            )}
            key={`dropdown-${idx}`}
            onClick={() => {
              setSelected(option.value)
              setOpen(false)
            }}
          >
            <p>{option.label}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Select
