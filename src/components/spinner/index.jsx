import React from 'react'

import { cn } from '@/lib/utils'

function Spinner({ className }) {
  return (
    <div
      className={cn('h-5 w-5 animate-spin rounded-full border-4 border-primary-600 border-t-transparent', className)}
    />
  )
}

export default Spinner
