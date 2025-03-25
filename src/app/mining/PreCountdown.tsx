'use client'

import Link from 'next/link'
import { useTranslations } from 'next-intl'
import React from 'react'

import Countdown from '@/app/mining/Countdown'
import NextImage from '@/components/image/NextImage'
import { TextHeading } from '@/components/typography'
import { useProject } from '@/context/ProjectProvider'

export default function PreCountdown() {
  const t = useTranslations()
  const { currentProject } = useProject()

  const socialLinks = [
    {
      url: currentProject.socials.twitter,
      icon: '/images/footer/x.svg',
      ariaLabel: 'Twitter/X',
    },
    {
      url: currentProject.socials.medium,
      icon: '/images/footer/vector.svg',
      ariaLabel: 'Medium',
    },
    {
      url: currentProject.socials.discord,
      icon: '/images/footer/discord.svg',
      ariaLabel: 'Discord',
    },
    ...(currentProject?.socials?.telegram
      ? [
          {
            url: currentProject.socials.telegram,
            icon: '/images/footer/telegram.svg',
            ariaLabel: 'Telegram',
          },
        ]
      : []),
  ]

  return (
    <div
      className='flex w-full flex-col items-center gap-8 rounded-2xl border border-primary-500/30 bg-neutral-900/70 text-center'
      style={{ padding: '4rem 1rem', margin: '0 auto' }}
    >
      {/* Announcement - centered text with responsive font sizes */}
      <div className='flex w-full flex-col items-center gap-3'>
        <TextHeading className='text-gradient-tertiary mb-4 px-2 text-center text-2xl font-bold sm:text-3xl'>
          {t('Pre-Mining Countdown Coming soon!')}
        </TextHeading>
        <Countdown targetDate='' />
        <p className='w-full max-w-2xl px-2 text-center text-base leading-relaxed text-neutral-200 sm:text-xl'>
          Be among the first to participate in our pre-mining pools and earn e{currentProject.token.symbol}!
        </p>
      </div>

      {/* CTAs - full width on mobile, side by side on desktop */}
      <div className='flex w-full max-w-md flex-col gap-4 px-4 sm:flex-row sm:justify-center sm:gap-5 sm:px-0'>
        <Link
          href={`${currentProject.socials.docs}/tokenomics/tokens/ecatx-pre-mining-token`}
          className='w-full flex-1 rounded-xl bg-primary-500 px-4 py-3 text-center font-medium text-white shadow-md transition-colors hover:bg-primary-400'
          target='_blank'
          rel='noopener noreferrer'
        >
          Pre-Mining Docs
        </Link>

        <Link
          href='/swap'
          className='w-full flex-1 rounded-xl border border-primary-500/50 bg-neutral-800 px-4 py-3 text-center font-medium text-white shadow-md transition-colors hover:bg-neutral-700'
        >
          Swap Now
        </Link>
      </div>

      {/* Join community section - centered text */}
      <div className='mt-2 flex w-full flex-col items-center gap-3'>
        <TextHeading className='text-center text-base text-neutral-200 sm:text-lg'>
          Join our community to get notified first
        </TextHeading>

        <div className='mt-2 flex justify-center gap-4 sm:gap-6'>
          {socialLinks.map((item, idx) => (
            <Link
              key={idx}
              href={item.url}
              className='relative flex h-10 w-10 items-center justify-center rounded-full bg-neutral-800 transition-colors hover:bg-primary-600'
              target='_blank'
              rel='noopener noreferrer'
              aria-label={item.ariaLabel}
            >
              <NextImage alt={item.ariaLabel} src={item.icon} className='h-5 w-5' />
            </Link>
          ))}
        </div>
      </div>

      <div className='mt-2 rounded-full border border-primary-500/20 bg-neutral-800 px-4 py-2 text-center text-sm font-medium text-primary-300 sm:text-base'>
        Stay tuned for our official launch date
      </div>
    </div>
  )
}
