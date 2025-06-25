import React from 'react'

import { cn } from '@/lib/utils'

export default function Banner({ children, className }) {
  return (
    <div
      className={cn(
        'flex items-center gap-4 rounded-xl border border-warn-900 bg-warn-950 p-2 pl-3 text-warn-100',
        className,
      )}
    >
      {children}
    </div>
  )
}
