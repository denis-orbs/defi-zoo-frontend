import Image from 'next/image'

import { cn } from '@/lib/utils'

/**
 * @description Must set width using `w-` className
 * Server component that handles loading state with CSS
 */
export default function CircleImage({ src, alt, className, ...rest }) {
  return (
    <div className='relative'>
      {src ? (
        <Image
          className={cn(
            'rounded-full',
            'opacity-0 transition-opacity duration-500 ease-in-out data-[loaded=true]:opacity-100',
            className,
          )}
          src={src}
          alt={alt || 'Image'}
          width={100}
          height={100}
          sizes='100vw'
          priority
          data-loaded='false'
          onLoad={e => {
            e.currentTarget.dataset.loaded = 'true'
          }}
          {...rest}
        />
      ) : (
        // Empty placeholder with the same dimensions to prevent layout shifts
        <div className={cn('rounded-full', className)} style={{ width: '100%', height: '100%' }} />
      )}
    </div>
  )
}
