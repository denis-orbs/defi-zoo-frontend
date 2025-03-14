'use client'

import { useProject } from '@/context/ProjectProvider'

function AnimatedBorderBox({ children, className = '', highlighted = false }) {
  const { currentColors } = useProject()
  return (
    <div className={`relative z-0 inline-block overflow-hidden rounded-xl text-center ${className}`}>
      {/* This is the animated border element - only shown when highlighted */}
      {highlighted && (
        <div
          className='absolute inset-0 left-1/2 top-1/2 z-[-2] h-[99999px] w-[99999px] -translate-x-1/2 -translate-y-1/2 animate-rotate bg-[0_0] bg-no-repeat'
          style={{
            backgroundImage: `conic-gradient(transparent, ${currentColors.primary[500]}, transparent 25%)`,
          }}
        />
      )}

      {/* This is the inner background */}
      <div className='absolute left-0.5 top-0.5 z-[-1] h-[calc(100%-4px)] w-[calc(100%-4px)] rounded-xl bg-neutral-950' />

      {/* Content */}
      <div className='relative'>{children}</div>
    </div>
  )
}

export default AnimatedBorderBox
