import React from 'react'

import { SearchIcon, XIcon } from '@/svgs'

import Input from '.'

function SearchInput({
  val,
  setVal,
  placeholder = 'Search',
  showIconClearText = true,
  showIconClose = false,
  onClear,
  ...rest
}) {
  return (
    <Input
      type='text'
      val={val}
      onChange={e => setVal(e.target.value)}
      placeholder={placeholder}
      LeadingIcon={<SearchIcon className='stroke-neutral-400' />}
      TrailingIcon={
        (showIconClearText && val) || showIconClose ? (
          <XIcon
            className='stroke-neutral-400 hover:cursor-pointer'
            onClick={() => {
              setVal('')
              onClear?.()
            }}
          />
        ) : null
      }
      {...rest}
    />
  )
}

export default SearchInput
