import { cn } from '@/lib/utils'

/**
 * @description Must set width using `w-` className
 * Component that handles loading state with CSS
 */
export default function CircleImage({
  src,
  alt,
  className,
  ...rest
}: {
  src: string
  alt?: string
  className?: string
  [key: string]: any
}) {
  // Validate src without hooks
  const isValidSrc = src && src.trim() !== ''

  return (
    <div className={cn('relative overflow-hidden rounded-full bg-neutral-800', className)}>
      {/* Always show the loading placeholder */}
      <div className='absolute inset-0 animate-pulse rounded-full bg-neutral-700' />

      {/* Only render img if src is valid */}
      {isValidSrc ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className='relative h-full w-full rounded-full object-cover'
          src={src}
          alt={alt || 'Token logo'}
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
