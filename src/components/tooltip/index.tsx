import React from 'react'
import { Tooltip } from 'react-tooltip'

import { cn } from '@/lib/utils'

interface CustomTooltipProps {
  children: React.ReactNode
  className?: string
  id: string
  place?: 'top' | 'bottom' | 'left' | 'right'
}

function CustomTooltip({ children, className = '', id, place = 'top' }: CustomTooltipProps) {
  return (
    <Tooltip
      id={id}
      place={place}
      className={cn('relative rounded-lg !bg-neutral-700 !p-3 !opacity-100 after:!bg-neutral-700', className)}
    >
      {children}
    </Tooltip>
  )
}

export default CustomTooltip
