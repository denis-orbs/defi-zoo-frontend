'use client'

import React from 'react'

import { cn } from '@/lib/utils'

import CircleImage from '../image/CircleImage'

function IconGroup({ logo1, logo2, className, classNames }) {
  return (
    <div className={cn('flex items-center', logo2 ? '-space-x-4' : '', className)}>
      <CircleImage
        className={cn('outline outline-4 outline-primary-950', classNames?.image)}
        src={logo1}
        alt='Project First Logo'
      />
      {logo2 && (
        <CircleImage
          className={cn('z-1 rounded-full outline outline-4 outline-primary-950', classNames?.image)}
          src={logo2}
          alt='Project Second Logo'
        />
      )}
    </div>
  )
}

export default IconGroup
