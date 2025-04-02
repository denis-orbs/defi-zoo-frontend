import Image from 'next/image'

import { cn } from '@/lib/utils'

/**
 * @description Must set width using `w-` className
 * Server component that handles loading state with CSS
 */
export default function CircleImage({ src, alt, className, ...rest }) {
  return (
    <Image
      className={cn(
        'rounded-full',
        'animate-pulse bg-neutral-600 data-[loaded=true]:animate-none data-[loaded=true]:bg-transparent',
        className,
      )}
      src={src}
      alt={alt || 'Image'}
      width={100}
      height={100}
      sizes='100vw'
      data-loaded='false'
      onLoad={e => {
        e.currentTarget.dataset.loaded = 'true'
      }}
      onError={e => {
        e.currentTarget.dataset.loaded = 'false'
        e.currentTarget.style.visibility = 'hidden'
      }}
      {...rest}
    />
  )
}
