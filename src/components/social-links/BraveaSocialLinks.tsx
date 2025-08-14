import Link from 'next/link'
import React from 'react'

import NextImage from '@/components/image/NextImage'

interface BraveaSocialLinksProps {
  className?: string
}

export default function BraveaSocialLinks({ className = '' }: BraveaSocialLinksProps) {
  return (
    <div className={`flex items-center justify-center gap-2 ${className}`}>
      {/* Learn More button */}
      <Link
        href='https://catex.gitbook.io/catex/info-and-security/catex-ido-and-token-launch-strategy'
        className='rounded-full bg-neutral-800 px-3 py-1 text-sm font-medium text-neutral-200 transition-all duration-200 hover:bg-primary-600 hover:text-white'
        target='_blank'
        rel='noopener noreferrer'
        aria-label='Learn more about Bravea Protocol'
      >
        Learn More
      </Link>

      {/* X (Twitter) */}
      <Link
        href='https://x.com/CatexBackup'
        className='group relative flex h-7 w-7 items-center justify-center rounded-full bg-neutral-800 transition-all duration-200 hover:scale-110 hover:bg-primary-600'
        target='_blank'
        rel='noopener noreferrer'
        aria-label='X (Twitter)'
      >
        <NextImage
          alt='X (Twitter)'
          src='/images/footer/x.svg'
          className='h-3.5 w-3.5 transition-opacity group-hover:opacity-90'
        />
      </Link>

      {/* Telegram */}
      <Link
        href='https://t.me/ZooFelines'
        className='group relative flex h-7 w-7 items-center justify-center rounded-full bg-neutral-800 transition-all duration-200 hover:scale-110 hover:bg-primary-600'
        target='_blank'
        rel='noopener noreferrer'
        aria-label='Telegram'
      >
        <NextImage
          alt='Telegram'
          src='/images/footer/telegram.svg'
          className='h-3.5 w-3.5 transition-opacity group-hover:opacity-90'
        />
      </Link>

      {/* Discord */}
      <Link
        href='https://discord.com/invite/Q46N9U7CQb'
        className='group relative flex h-7 w-7 items-center justify-center rounded-full bg-neutral-800 transition-all duration-200 hover:scale-110 hover:bg-primary-600'
        target='_blank'
        rel='noopener noreferrer'
        aria-label='Discord'
      >
        <NextImage
          alt='Discord'
          src='/images/footer/discord.svg'
          className='h-3.5 w-3.5 transition-opacity group-hover:opacity-90'
        />
      </Link>
    </div>
  )
}
