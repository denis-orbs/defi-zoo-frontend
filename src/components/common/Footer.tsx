/* eslint-disable react/no-danger */

'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'

import { useProject } from '@/context/ProjectProvider'
import { cn } from '@/lib/utils'

import NextImage from '../image/NextImage'

/**
 * @i18n
 * footer.legal_disclaimer
 * footer.copyright
 * footer.description
 * home.heroText.lynex
 * home.heroText.ocelex
 * home.heroText.catex
 */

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
          <path d='M4.5 4L0.5 0H8.5L4.5 4Z' fill='currentColor' />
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
  const { currentProject, currentColors } = useProject()
  const { t } = useTranslation()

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
      url:
        currentProject.socials.telegram && currentProject.socials.telegram !== ''
          ? currentProject.socials.telegram
          : 'https://t.me/ZooFelines',
    },
  ]

  const onLogoClick = () => {
    push('/')
  }
  return (
    <>
      <div className='container-footer relative w-full overflow-y-visible'>
        <div
          className={cn(
            'footer lg:mt-26 relative mx-auto max-w-[1400px] overflow-y-hidden px-10 pb-[130px] pt-10 lg:pb-[48px] lg:pt-[58px]',
            !isHomePage ? 'mt-0 lg:mt-0' : '',
          )}
        >
          <svg
            xmlns='http://www.w3.org/2000/svg'
            width='100%'
            height='2'
            viewBox='0 0 1136 2'
            fill='none'
            className='footer-linear w-full'
          >
            <path d='M0 1L568 1.00005L1136 1.0001' stroke='url(#paint0_linear_footer)' strokeOpacity='0.35' />
            <defs>
              <linearGradient
                id='paint0_linear_footer'
                x1='0'
                y1='2.027'
                x2='1136.5'
                y2='2.027'
                gradientUnits='userSpaceOnUse'
              >
                <stop stopColor={currentColors.primary[600]} stopOpacity='0' />
                <stop offset='0.506195' stopColor={currentColors.primary[600]} stopOpacity='0.493805' />
                <stop offset='1' stopColor={currentColors.primary[600]} stopOpacity='0' />
              </linearGradient>
            </defs>
          </svg>
          <Image
            width={500}
            height={500}
            className='footer-logo invisible absolute bottom-[-50%] right-0 hidden max-w-[400px] object-contain pt-6 opacity-[5%] sm:visible sm:block'
            src={currentProject.branding.tokenLogo}
            alt='background logo'
          />
          <div className='relative w-full justify-between pt-6 md:flex lg:pt-[70px]'>
            <div className='flex flex-col justify-between'>
              <div>
                <Image
                  width={106}
                  height={60}
                  className='h-6 w-[106px] cursor-pointer object-contain'
                  src={currentProject.branding.logoUri}
                  alt={`${currentProject.title} logo`}
                  onClick={() => onLogoClick()}
                />
                <p className='mt-4 text-sm leading-4 text-neutral-400'>{t(currentProject.footerContent.description)}</p>
                <div className='mt-10 text-sm hover:underline'>
                  <Link href={currentProject.socials.legalDisclaimer} rel='nofollow noopener' target='_blank'>
                    {t('footer.legal_disclaimer')}
                  </Link>
                </div>
                <p className='mt-1 text-xs leading-4 text-neutral-400'>
                  {t('footer.copyright', {
                    year: new Date().getFullYear(),
                    title: currentProject.title,
                  })}
                </p>
              </div>
              <div className='mt-4 hidden items-center space-x-3 lg:mt-0 lg:flex'>
                {footerSocialLinks
                  .filter(item => item.url)
                  .map((item, idx) => (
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
                    <span key={idx} className='text-neutral-200' onClick={() => push(item.url)}>
                      {item.link}
                    </span>
                  ))}
                </div>
                <div className='hidden flex-col space-y-3 text-sm leading-5 lg:flex'>
                  {footerLinks[1].map((item, idx) => (
                    <span key={idx} className='text-neutral-200' onClick={() => push(item.url)}>
                      {item.link}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className='footer-shadow absolute bottom-0 left-[50%] -z-10 hidden w-1/2 -translate-x-1/2 md:block'>
          <svg width='100%' height='400' viewBox='0 0 800 400' fill='none' xmlns='http://www.w3.org/2000/svg'>
            <g filter='url(#filter0_f_footer)'>
              <ellipse cx='400' cy='400' rx='200' ry='100' fill={currentColors.primary[600]} fillOpacity='0.15' />
            </g>
            <defs>
              <filter
                id='filter0_f_footer'
                x='0'
                y='100'
                width='800'
                height='600'
                filterUnits='userSpaceOnUse'
                colorInterpolationFilters='sRGB'
              >
                <feFlood floodOpacity='0' result='BackgroundImageFix' />
                <feBlend mode='normal' in='SourceGraphic' in2='BackgroundImageFix' result='shape' />
                <feGaussianBlur stdDeviation='100' result='effect1_foregroundBlur' />
              </filter>
            </defs>
          </svg>
        </div>
        <div className='footer-shadow absolute bottom-0 h-full w-full md:hidden'>
          <svg width='100%' height='100%' viewBox='0 0 400 400' fill='none' xmlns='http://www.w3.org/2000/svg'>
            <g filter='url(#filter0_f_footer_mobile)'>
              <ellipse cx='200' cy='400' rx='100' ry='50' fill={currentColors.primary[600]} fillOpacity='0.15' />
            </g>
            <defs>
              <filter
                id='filter0_f_footer_mobile'
                x='0'
                y='200'
                width='400'
                height='400'
                filterUnits='userSpaceOnUse'
                colorInterpolationFilters='sRGB'
              >
                <feFlood floodOpacity='0' result='BackgroundImageFix' />
                <feBlend mode='normal' in='SourceGraphic' in2='BackgroundImageFix' result='shape' />
                <feGaussianBlur stdDeviation='50' result='effect1_foregroundBlur' />
              </filter>
            </defs>
          </svg>
        </div>
      </div>
      {isHomePage && (
        <div className='fixed bottom-[20px] left-[50%] z-[100] flex translate-x-[-50%] transform items-center space-x-5 rounded-full border border-neutral-200/[0.04] bg-primary-900/20 px-4 py-[11px] backdrop-blur-[20px] lg:hidden'>
          {currentProject.socials.twitter !== '' && (
            <AnimatedIcon
              externalLink={currentProject.socials.twitter}
              hoverData='X'
              icon='/images/footer/xmb.svg'
              iconColored='/images/footer/xcolored.svg'
            />
          )}
          {currentProject.socials.discord !== '' && (
            <AnimatedIcon
              externalLink={currentProject.socials.discord}
              hoverData='Discord'
              icon='/images/footer/discordmb.svg'
              iconColored='/images/footer/discordcolored.svg'
            />
          )}
          {currentProject.socials.medium !== '' && (
            <AnimatedIcon
              externalLink={currentProject.socials.medium}
              hoverData='Medium'
              icon='/images/footer/vectormb.svg'
              iconColored='/images/footer/vectorcolored.svg'
            />
          )}
          <AnimatedIcon
            externalLink={
              currentProject.socials.telegram && currentProject.socials.telegram !== ''
                ? currentProject.socials.telegram
                : 'https://t.me/ZooFelines'
            }
            hoverData='Telegram'
            icon='/images/footer/telegrammb.svg'
            iconColored='/images/footer/telegramcolored.svg'
          />
        </div>
      )}
    </>
  )
}

export default Footer
