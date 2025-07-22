'use client'

import { useEffect, useState } from 'react'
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

interface NotifyBannerProps {
  /** Main text content before the link */
  text: string
  /** Link text */
  linkText: string
  /** Link href - can be internal (/path) or external (https://) */
  href: string
  /** Unique storage key for dismissal persistence */
  storageKey: string
  /** Chains where banner should show */
  showOnChains: number[]
}

export function NotifyBanner({ text, linkText, href, storageKey, showOnChains }: NotifyBannerProps) {
  const [isVisible, setIsVisible] = useState(false)
  const { currentColors } = useProject()
  const chainId = useChainId()

  // Check if current chain is in allowed chains
  const shouldShow = showOnChains.includes(chainId)

  useEffect(() => {
    if (!shouldShow) {
      setIsVisible(false)
      return
    }

    // Check if user has dismissed this banner permanently
    const hideForever = localStorage.getItem(storageKey) === 'true'
    if (hideForever) {
      setIsVisible(false)
      return
    }

    setIsVisible(true)
  }, [shouldShow, storageKey])

  const handleDismiss = () => {
    setIsVisible(false)
    localStorage.setItem(storageKey, 'true')
  }

  const isExternalLink = href.startsWith('http')

  if (!shouldShow || !isVisible) return null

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
            {text}{' '}
            <a
              href={href}
              {...(isExternalLink && { target: '_blank', rel: 'noopener noreferrer' })}
              className='font-bold underline hover:no-underline'
              style={{ color: currentColors.buttonText }}
            >
              {linkText}
            </a>
          </span>
        </div>
      </div>
      <button
        type='button'
        onClick={handleDismiss}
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

// Convenience component for the current pre-mining banner
export function PreMiningBanner() {
  return (
    <NotifyBanner
      text='Catex Pre-Mining is Complete -'
      linkText='Claim and convert now!'
      href='/mining'
      storageKey='hide-catex-premining-banner'
      showOnChains={[unichain.id]}
    />
  )
}
