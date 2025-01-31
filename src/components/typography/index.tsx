import React from 'react'

import { cn } from '@/lib/utils'

interface ParagraphProps {
  children: React.ReactNode
  className?: string
  title?: string
}

export function Paragraph({ children, className = '', title = '' }: ParagraphProps) {
  return (
    <span className={cn('text-neutral-300', className)} title={title}>
      {children}
    </span>
  )
}

interface TextHeadingProps {
  children: React.ReactNode
  className?: string
}

export function TextHeading({ children, className = '', ...props }: TextHeadingProps) {
  return (
    <span className={cn('font-medium text-neutral-50', className)} {...props}>
      {children}
    </span>
  )
}

interface TextSubHeadingProps {
  children: React.ReactNode
  className?: string
}

export function TextSubHeading({ children, className = '' }: TextSubHeadingProps) {
  return <span className={cn('text-sm text-neutral-500', className)}>{children}</span>
}
