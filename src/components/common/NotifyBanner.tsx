'use client'

import { useEffect, useState } from 'react'
import { unichain } from 'viem/chains'
import { useChainId } from 'wagmi'

import { useProject } from '@/context/ProjectProvider'
import { XIcon } from '@/svgs'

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
      className='flex w-full items-center gap-4 border-b border-t border-primary-900 bg-primary-900 px-6 py-1'
      style={{
        background: `linear-gradient(to right, ${currentColors.primary[800]}, ${currentColors.secondary[600]}, ${currentColors.tertiary[800]})`,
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
      <button type='button' onClick={handleDismiss} className='flex h-5 w-5 items-center justify-center rounded-full'>
        <XIcon className='h-6 w-6' style={{ stroke: 'white' }} />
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
