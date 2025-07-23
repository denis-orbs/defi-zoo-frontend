import React from 'react'

import { cn } from '@/lib/utils'

export default function Banner({ children, className }) {
  return (
    <div
      className={cn(
        'flex w-full items-center gap-4 border-b border-t border-primary-900 bg-primary-900 px-2 py-1 pl-3 ',
        className,
      )}
    >
      {children}
    </div>
  )
}
