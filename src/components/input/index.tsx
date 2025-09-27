import React from 'react'
import { useTranslation } from 'react-i18next'

import { cn } from '@/lib/utils'

interface InputProps {
  className?: string
  classNames?: {
    input?: string
  }
  onChange?: (_e: React.ChangeEvent<HTMLInputElement>) => void
  onClick?: (e: React.MouseEvent<HTMLInputElement>) => void
  val: string
  LeadingIcon?: React.ReactNode
  suffix?: string
  prefix?: string
  TrailingIcon?: React.ReactNode
  TrailingButton?: React.ReactNode
  type?: 'text' | 'number' | 'password'
  placeholder?: string
  isLocale?: boolean
  readOnly?: boolean
  autoFocus?: boolean
}

function Input({
  className,
  classNames,
  onChange,
  onClick,
  val,
  LeadingIcon,
  suffix,
  prefix,
  TrailingIcon,
  TrailingButton,
  type = 'number',
  placeholder = '0',
  isLocale = true,
  readOnly = false,
  autoFocus = false,
}: InputProps) {
  const { t } = useTranslation()

  return (
    <div className={cn('relative flex items-center', className)}>
      <input
        type={type}
        lang='en'
        onChange={onChange}
        onClick={onClick}
        className={cn(
          'container-round w-full rounded-lg border border-neutral-700 bg-neutral-700 py-3 text-neutral-50 placeholder-neutral-400 transition-all duration-150 ease-out focus:border-neutral-500',
          LeadingIcon ? 'pl-12' : prefix ? 'pl-7' : 'pl-4',
          TrailingIcon || suffix ? 'pr-7' : 'pr-3',
          TrailingIcon && TrailingButton ? 'pr-20' : '',
          classNames?.input,
        )}
        placeholder={isLocale && placeholder !== '' && placeholder !== '0' ? t(placeholder) : placeholder}
        value={val}
        readOnly={readOnly}
        autoFocus={autoFocus}
      />
      {prefix && <span className='absolute bottom-0 left-3 top-0 my-auto h-fit text-neutral-400'>{prefix}</span>}
      {LeadingIcon && <div className='absolute bottom-0 left-4 top-0 my-auto h-5 w-5'>{LeadingIcon}</div>}
      {suffix && <span className='absolute bottom-0 right-3 top-0 my-auto h-fit text-neutral-400'>{suffix}</span>}
      {TrailingIcon && <div className='absolute bottom-0 right-3 top-0 my-auto h-5 w-5'>{TrailingIcon}</div>}
      {TrailingButton && (
        <div className={cn('absolute bottom-0 top-0 my-auto flex items-center', TrailingIcon ? 'right-12' : 'right-3')}>
          {TrailingButton}
        </div>
      )}
    </div>
  )
}

export default Input
