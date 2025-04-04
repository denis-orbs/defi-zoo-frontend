import Image from 'next/image'
import React from 'react'

import { cn } from '@/lib/utils'

import Skeleton from '../skeleton'

/**
 * @description Must set width using `w-` className
 */
export default function NextImage({ src, alt, className, ...rest }) {
  if (!src) {
    return <Skeleton className={className} />
  }

  return (
    <Image
      className={cn('transition-opacity', className)}
      src={src}
      alt={alt}
      width={100}
      height={100}
      sizes='100vw'
      loading='lazy'
      placeholder='blur'
      blurDataURL='data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiM0QjUwNjMiLz48L3N2Zz4='
      {...rest}
    />
  )
}
