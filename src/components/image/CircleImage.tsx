import { cn } from '@/lib/utils'

/**
 * @description Component that handles loading state with CSS
 * Height and width can be set via props or className
 */
export default function CircleImage({
  src,
  alt,
  className,
  height,
  width,
  ...rest
}: {
  src: string
  alt?: string
  className?: string
  height?: number | string
  width?: number | string
  [key: string]: any
}) {
  // Validate src without hooks
  const isValidSrc = src && src.trim() !== ''

  // Create style object for dimensions if provided
  const style = {
    ...(height !== undefined && { height: typeof height === 'number' ? `${height}px` : height }),
    ...(width !== undefined && { width: typeof width === 'number' ? `${width}px` : width }),
    ...rest.style,
  }

  return (
    <div className={cn('relative overflow-hidden rounded-full bg-neutral-800', className)} style={style}>
      {/* Always show the loading placeholder */}
      <div className='absolute inset-0 animate-pulse rounded-full bg-neutral-700' />

      {/* Only render img if src is valid */}
      {isValidSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className='relative h-full w-full rounded-full object-cover'
          src={src}
          alt={alt || 'Token logo'}
          style={style}
          onLoad={e => {
            const parent = e.currentTarget.parentElement
            if (parent) {
              const loader = parent.querySelector('.animate-pulse')
              if (loader) loader.classList.add('hidden')
            }
          }}
          onError={e => {
            // On error, hide the img but keep the loader visible
            e.currentTarget.classList.add('hidden')
          }}
          {...rest}
        />
      ) : null}
    </div>
  )
}
