import React from 'react'

import { cn } from '@/lib/utils'

function Highlight({ children, className }) {
  return (
    <div className='relative inline-flex h-12 w-12 items-center justify-center rounded-lg border border-white border-opacity-10 bg-white bg-opacity-5 p-1.5'>
      <div
        className={cn('inline-flex h-9 w-9 items-center justify-center rounded-md bg-neutral-500 shadow', className)}
      >
        <div className='absolute top-[18px] h-10 w-10 rounded-full bg-primary-500/30 blur-lg' />
        {children}
      </div>
    </div>
  )
}
export default Highlight
