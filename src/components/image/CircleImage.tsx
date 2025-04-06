import Image from 'next/image'

import { cn } from '@/lib/utils'

/**
 * @description Must set width using `w-` className
 * Server component that handles loading state with CSS
 */
export default function CircleImage({
  src,
  alt,
  className,
  width,
  height,
  ...rest
}: {
  src: string
  alt?: string
  className?: string
  width?: number | string
  height?: number | string
  [key: string]: any
}) {
  return (
    <div
      className={cn(
        'relative animate-pulse overflow-hidden rounded-full bg-neutral-800',
        'data-[loaded=true]:animate-none data-[loaded=true]:bg-transparent',
        className,
      )}
      style={{ width, height }}
      data-loaded='false'
    >
      <Image
        className='h-full w-full rounded-full'
        src={src}
        alt={alt || 'Image'}
        width={typeof width === 'string' ? parseInt(width, 10) : (width ?? 100)}
        height={typeof height === 'string' ? parseInt(height, 10) : (height ?? 100)}
        sizes='100vw'
        onLoad={e => {
          // Set loaded state on the parent div
          e.currentTarget.parentElement.dataset.loaded = 'true'
        }}
        onError={e => {
          // Keep parent in loading state
          e.currentTarget.parentElement.dataset.loaded = 'false'
          // Hide only the image, not the container
          e.currentTarget.style.display = 'none'
        }}
        {...rest}
      />
    </div>
  )
}
