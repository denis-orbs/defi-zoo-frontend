'use client'

import React, { JSX } from 'react'

import CustomTooltip from '@/components/tooltip'
import { TextHeading } from '@/components/typography'
import { InfoIcon, RocketIcon } from '@/svgs'

interface AprDisplayProps {
  apr: number | string
  withTooltip?: boolean
  tooltip?: JSX.Element
  boosted?: boolean
  poolAddress?: string
  small?: boolean
}

function AprDisplay({ apr, withTooltip, tooltip, boosted, poolAddress, small }: AprDisplayProps): JSX.Element {
  return (
    <div className='flex items-center justify-start gap-2'>
      <div className='flex items-center gap-1 text-nowrap rounded-full bg-primary-800/30 px-2 py-1 text-primary-500'>
        <div className='flex items-center gap-2'>
          {boosted && <RocketIcon className='h-4 w-4 fill-primary-400' />}
          <span className={`${small && 'text-sm'} font-bold`}>{apr}</span>
        </div>
      </div>
      {withTooltip && tooltip && (
        <>
          <InfoIcon className='size-4 stroke-primary-800' data-tooltip-id={`apr-${poolAddress}`} />
          <CustomTooltip className='min-w-[130px]' id={`apr-${poolAddress}`}>
            <TextHeading className='text-sm'>APR</TextHeading>
            {tooltip}
          </CustomTooltip>
        </>
      )}
    </div>
  )
}

export default AprDisplay
