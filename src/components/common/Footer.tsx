/* eslint-disable react/no-danger */

'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import React from 'react'

import { useProject } from '@/context/ProjectProvider'
import { cn } from '@/lib/utils'

import NextImage from '../image/NextImage'

function AnimatedIcon({ externalLink, hoverData, icon, iconColored }) {
  return (
    <a className='group relative' href={externalLink}>
      <div className='font-figtree absolute -top-6 left-[50%] translate-x-[-50%] transform  whitespace-nowrap rounded bg-primary-900 px-2 py-1.5 text-base leading-4 opacity-0 transition-all duration-300 ease-in-out group-hover:-top-12 group-hover:opacity-100'>
        <svg
          className='absolute -bottom-1 left-[50%] translate-x-[-50%] transform'
          width={9}
          height={4}
          viewBox='0 0 9 4'
          fill='none'
          xmlns='http://www.w3.org/2000/svg'
        >
          <path d='M4.5 4L0.5 0H8.5L4.5 4Z' fill='#311530' />
        </svg>
        <p dangerouslySetInnerHTML={{ __html: hoverData }} />
      </div>
      <NextImage
        alt='icon'
        src={icon}
        className='w-fit transition-all duration-500 ease-linear group-hover:h-0 group-hover:w-0 group-hover:opacity-0'
      />
      <NextImage
        alt='icon'
        src={iconColored}
        className='h-0 w-0 opacity-0 transition-all duration-500 ease-linear group-hover:h-auto group-hover:w-auto group-hover:opacity-100'
      />
    </a>
  )
}

const footerLinks = [[], []]
// const footerLinks = [
//   [
//     {
//       link: 'About us',
//       url: '/',
//     },
//     {
//       link: 'Learn more',
//       url: '/',
//     },
//     {
//       link: 'THE story',
//       url: '/',
//     },
//   ],
//   [
//     {
//       link: 'Contact',
//       url: '/',
//     },
//     {
//       link: 'Terms of Service',
//       url: '/',
//     },
//     {
//       link: 'Privacy Policy',
//       url: '/',
//     },
//   ],
// ]
function Footer({ isHomePage = false }) {
  const { push } = useRouter()
  const t = useTranslations()
  const { currentProject } = useProject()

  const footerSocialLinks = [
    {
      svg: '/images/footer/x.svg',
      url: currentProject.socials.twitter,
    },
    {
      svg: '/images/footer/vector.svg',
      url: currentProject.socials.medium,
    },
    {
      svg: '/images/footer/discord.svg',
      url: currentProject.socials.discord,
    },
    {
      svg: '/images/footer/telegram.svg',
      url: currentProject.socials.telegram,
    },
  ]

  const onLogoClick = () => {
    push('/')
  }
  return (
    <>
      <div className='relative w-full'>
        <div
          className={cn(
            'footer relative mx-auto mt-28 max-w-[1400px] px-10 pb-[184px] pt-10 lg:mt-36 lg:pb-[48px] lg:pt-[58px]',
            !isHomePage ? 'mt-0 lg:mt-0' : '',
          )}
        >
          <NextImage alt='linear gradient line' src='/images/footer/linearGradientLine.svg' className='w-full' />
          <Image
            width={400}
            height={400}
            className='invisible absolute bottom-0 right-0 hidden max-w-[400px] pt-6 sm:visible sm:block'
            src='/images/footer/bg-footer-logo.svg'
            alt='logo'
          />
          <div className='relative z-10 w-full justify-between pt-6 md:flex lg:pt-[70px]'>
            <div className='flex flex-col justify-between'>
              <div>
                <Image
                  width={106}
                  height={60}
                  className='h-6 w-[106px] cursor-pointer'
                  src={currentProject.branding.logoUri}
                  alt={`${currentProject.title} logo`}
                  onClick={() => onLogoClick()}
                />
                <p className='mt-4 text-sm leading-4 text-white/60'>{currentProject.homeContent.heroText}</p>
                <div className='mt-10 text-sm hover:underline'>
                  <Link href={currentProject.socials.legalDisclaimer} rel='nofollow noopener' target='_blank'>
                    Legal Disclaimer
                  </Link>
                </div>
                <p className='mt-1 text-xs leading-4 text-white/50'>© {t('All rights reserved')}</p>
              </div>
              <div className='mt-4 hidden items-center space-x-3 lg:mt-0 lg:flex'>
                {footerSocialLinks.map((item, idx) => (
                  <a
                    className='relative flex h-6 w-6 transform flex-col items-center justify-center transition-all duration-150 ease-in-out hover:scale-125'
                    key={idx}
                    href={item.url}
                    target='__blank'
                  >
                    <NextImage alt='svg' className='absolute w-fit' src={item.svg} />
                  </a>
                ))}
              </div>
            </div>
            <div className='mt-10 hidden flex-col space-y-10 lg:mt-0 lg:flex lg:flex-row lg:space-x-14 lg:space-y-0'>
              <div className='flex space-x-12'>
                <div className='flex flex-col space-y-3 text-sm leading-5'>
                  {footerLinks[0].map((item, idx) => (
                    <span key={idx} className=' text-white/80' onClick={() => push(item.url)}>
                      {item.link}
                    </span>
                  ))}
                </div>
                <div className='hidden flex-col space-y-3 text-sm leading-5 lg:flex'>
                  {footerLinks[1].map((item, idx) => (
                    <span key={idx} className=' text-white/80' onClick={() => push(item.url)}>
                      {item.link}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
        <NextImage
          alt='background'
          src='/images/footer/footer-glow.png'
          className='absolute bottom-0 left-[50%] -z-10 hidden w-1/2 -translate-x-1/2 md:block'
        />
        <NextImage
          alt='background'
          src='/images/footer/footer-glow.png'
          className='absolute bottom-0 h-full w-full md:hidden'
        />
      </div>
      <div className='fixed bottom-[20px] left-[50%] z-[100] flex translate-x-[-50%] transform items-center space-x-5 rounded-full border border-white/[0.04] bg-[rgba(41,25,47,0.20)] px-4 py-[11px] backdrop-blur-[20px] lg:hidden'>
        <AnimatedIcon
          externalLink={currentProject.socials.twitter}
          hoverData='X'
          icon='/images/footer/xmb.svg'
          iconColored='/images/footer/xcolored.svg'
        />
        <AnimatedIcon
          externalLink={currentProject.socials.discord}
          hoverData='Discord'
          icon='/images/footer/discordmb.svg'
          iconColored='/images/footer/discordcolored.svg'
        />
        <AnimatedIcon
          externalLink={currentProject.socials.medium}
          hoverData='Medium'
          icon='/images/footer/vectormb.svg'
          iconColored='/images/footer/vectorcolored.svg'
        />
        <AnimatedIcon
          externalLink={currentProject.socials.telegram}
          hoverData='Telegram'
          icon='/images/footer/telegrammb.svg'
          iconColored='/images/footer/telegramcolored.svg'
        />
      </div>
    </>
  )
}

export default Footer
