'use client'

import { useState } from 'react'
import { unichain } from 'viem/chains'
import { useChainId } from 'wagmi'

import { useProject } from '@/context/ProjectProvider'
import { XIcon } from '@/svgs'

function FallbackXIcon({ className = '', color = '#fff' }) {
  return (
    <svg className={className} viewBox='0 0 20 20' fill='none' width='20' height='20'>
      <path d='M15 5L5 15M5 5L15 15' stroke={color} strokeWidth='1.67' strokeLinecap='round' strokeLinejoin='round' />
    </svg>
  )
}

export function IdoBanner() {
  const [isVisible, setIsVisible] = useState(true)
  const { currentColors } = useProject()
  const chainId = useChainId()

  if (chainId === unichain.id) return null
  if (!isVisible) return null

  return (
    <div
      className='relative flex items-center justify-between p-4 shadow-lg'
      style={{
        background: `linear-gradient(to right, ${currentColors.primary[500]}, ${currentColors.secondary[400]}, ${currentColors.tertiary[400]})`,
      }}
    >
      <div className='flex flex-1 items-center justify-center text-center sm:justify-start'>
        <div className='flex items-center space-x-2'>
          <div
            className='flex h-2 w-2 animate-pulse rounded-full'
            style={{ backgroundColor: currentColors.buttonText }}
          />
          <span className='text-sm font-medium sm:text-base' style={{ color: currentColors.buttonText }}>
            Catex IDO on Unichain — Starts on July 14th.{' '}
            <a
              href='https://app.catex.fi/ido'
              target='_blank'
              rel='noopener noreferrer'
              className='font-bold underline hover:no-underline'
              style={{ color: currentColors.buttonText }}
            >
              Join now!
            </a>
          </span>
        </div>
      </div>
      <button
        type='button'
        onClick={() => setIsVisible(false)}
        className='flex h-5 w-5 items-center justify-center rounded-full focus:outline-none focus:ring-2'
        style={
          {
            backgroundColor: `${currentColors.neutral[200]}cc`,
            color: currentColors.buttonText,
            '--tw-ring-color': `${currentColors.buttonText}50`,
          } as React.CSSProperties
        }
        aria-label='Close banner'
        onMouseOver={e => (e.currentTarget.style.backgroundColor = `${currentColors.neutral[200]}ff`)}
        onFocus={e => (e.currentTarget.style.backgroundColor = `${currentColors.neutral[200]}ff`)}
        onMouseOut={e => (e.currentTarget.style.backgroundColor = `${currentColors.neutral[200]}cc`)}
        onBlur={e => (e.currentTarget.style.backgroundColor = `${currentColors.neutral[200]}cc`)}
      >
        {typeof XIcon === 'function' ? (
          <XIcon className='h-3 w-3' style={{ color: currentColors.buttonText, stroke: currentColors.buttonText }} />
        ) : (
          <FallbackXIcon className='h-3 w-3' color={currentColors.buttonText} />
        )}
      </button>
    </div>
  )
}
