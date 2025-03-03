import { useEffect, useRef, useState } from 'react'

import NextImage from '@/components/image/NextImage'
import { TextHeading } from '@/components/typography'
import { useProject } from '@/context/ProjectProvider'
import { PointData } from '@/state/pools/types'

interface PointsProps {
  points?: PointData[]
  className?: string
}

export default function Points({ points, className = '' }: PointsProps) {
  const { currentColors } = useProject()
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  if (!points?.length) return null

  return (
    <div className={`relative flex items-center ${className}`} ref={containerRef}>
      <div className='relative z-0 flex cursor-pointer md:-space-x-2' onClick={() => setIsOpen(!isOpen)}>
        {[...points].reverse().map((point, index) => (
          <div key={`point-${index}`} className='relative' style={{ zIndex: index + 1 }}>
            <div
              className='size-5 rounded-full transition-transform hover:scale-110'
              style={{
                borderColor: currentColors.neutral[500],
                borderWidth: '1px',
                backgroundColor: '#1f1f1f',
                position: 'relative',
              }}
            >
              <div className='absolute inset-0 rounded-full bg-neutral-700' />
              <div className='absolute inset-[1px] overflow-hidden rounded-full bg-neutral-700'>
                <NextImage src={point.logoUrl} alt={point.name} className='size-full object-cover' />
              </div>
            </div>
          </div>
        ))}
      </div>
      {isOpen && (
        <div className='absolute left-0 top-full z-50 mt-2 rounded-lg bg-neutral-700 p-3 shadow-lg'>
          <div className='flex min-w-[180px] flex-col gap-2'>
            <TextHeading className='border-b border-neutral-600 pb-2 text-sm'>Points</TextHeading>
            {points.map((point, index) => (
              <div
                key={index}
                className='flex items-center gap-2 rounded p-1 transition-colors hover:bg-neutral-600/50'
              >
                <div className='size-4 shrink-0'>
                  <NextImage src={point.logoUrl} alt={point.name} className='size-full rounded-full object-cover' />
                </div>
                <div className='flex flex-col'>
                  <TextHeading className='text-xs'>{point.name}</TextHeading>
                  <a
                    href={point.infoUrl}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='text-xs text-primary-500 hover:text-primary-400'
                  >
                    Learn more
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
