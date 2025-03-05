import { useTranslations } from 'next-intl'
import React from 'react'

import { cn } from '@/lib/utils'

interface SelectionItemProps {
  className?: string
  item: {
    label: string | number
    active?: boolean
    disabled?: boolean
    onClickHandler: () => void
  }
  isFull?: boolean
  isSmall?: boolean
  isTall?: boolean
}

function SelectionItem({ className = '', item, isFull = false, isSmall = false, isTall = false }: SelectionItemProps) {
  const t = useTranslations()

  return (
    <button
      type='button'
      className={cn(
        'cursor-pointer rounded-md px-2 py-1',
        isTall ? 'text-sm text-neutral-300' : 'text-xs text-neutral-300',
        'outline outline-2 outline-offset-4 outline-transparent',
        'transition-all duration-150 ease-out',
        'hover:bg-neutral-700 active:outline-focus',
        item.active && 'bg-neutral-700 font-medium text-neutral-200',
        item.disabled && 'cursor-not-allowed outline-transparent',
        className,
        isFull && 'flex-1',
        !isSmall && !isTall && 'lg:px-3 lg:py-2 lg:text-sm',
        isTall && 'lg:px-3 lg:text-base',
        // Taller padding and flex layout for tall mode
        isTall && 'flex h-full items-center justify-center',
        isTall && (item.active ? 'py-4' : 'py-3'),
      )}
      onClick={item.onClickHandler}
    >
      {typeof item.label === 'number' ? `${item.label}%` : t(item.label)}
    </button>
  )
}

interface SelectionProps {
  className?: string
  data: Array<{
    label: string | number
    active?: boolean
    disabled?: boolean
    onClickHandler: () => void
  }>
  isFull?: boolean
  isSmall?: boolean
  isTall?: boolean
}

function Selection({ className = '', data, isFull = false, isSmall = false, isTall = false }: SelectionProps) {
  return (
    <div
      className={cn(
        'inline-flex gap-0.5 rounded-lg bg-neutral-800 p-1',
        isTall ? 'h-full items-stretch' : 'items-center',
        'justify-center',
        className,
      )}
    >
      {data.map((item, idx) => (
        <SelectionItem item={item} key={`selection-${idx}`} isFull={isFull} isSmall={isSmall} isTall={isTall} />
      ))}
    </div>
  )
}

export default Selection
