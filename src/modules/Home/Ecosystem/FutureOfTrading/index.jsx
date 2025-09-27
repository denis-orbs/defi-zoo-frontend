'use client'

import { motion } from 'framer-motion'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { TrailingButton } from '@/components/buttons/Button'
import { useProject } from '@/context/ProjectProvider'
import { cn } from '@/lib/utils'
import EC22 from '@/modules/Home/Ecosystem/FutureOfTrading/EC22'

import { TokenomicsIllustration } from './TokenomicsIllustration'
import { Heading } from '../../Common/Heading'
import HomeImage from '../../Common/HomeImage'

export function FutureOfTrading() {
  const [tradingData, setTradingData] = useState('Tokenomics')
  const { t } = useTranslation()
  const { currentColors, currentProject } = useProject()

  const tradingDataObject = {
    'Protocol System': {
      description:
        'Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry',
    },
    Tokenomics: {
      description: `${currentProject.title} Tokenomics`,
    },
  }

  const codeHtml = `<p class=''><span class='text-primary-600'>const</span> siweConfig: SIWEConfig = </p>
    ...
    <p>
    verifyMessage:
    </p>
    <p><span class='text-primary-600'>async</span> ({ message, signature }) </p>
  <span class='text-tertiary-400'>=></span> fetch('/api/siwe/verify', {<br>
    method: 'POST',<br>
    headers: {<br>
    '<span class='text-primary-600'>Content-Type</span>':&nbsp;
    <span class='text-success-600'>'application/json',</span><br>
    },<br>
    body: <span class='text-primary-600'>JSON</span>.stringify
    <span class='text-tertiary-400'>({</span> message, signature <span class='text-tertiary-400'>})</span>,<br>
    }).then((res) <span class='text-tertiary-400'>=></span> res.ok),<br>
    ...<br>
    };`

  const codeHtmlMobile = `<p>terraform {  <br>
    &nbsp; &nbsp; required_providers  {
      <br>   &nbsp; &nbsp; &nbsp; aws = {
        <br>
        &nbsp; &nbsp; &nbsp; &nbsp; source  = "hashicorp/aws" <br>
        &nbsp; &nbsp; &nbsp; &nbsp; version = "~> 4.0"  <br>
        &nbsp; &nbsp; &nbsp;} <br>
        &nbsp; &nbsp; &nbsp;provider = {   <br>
          &nbsp; &nbsp; &nbsp; &nbsp;source = "${currentProject.title}/${currentProject.title}"  <br>
          &nbsp; &nbsp; &nbsp;} <br>
          &nbsp; &nbsp} <br>
  } <br><br>variable "AWS_ACCESS_KEY_ID" {}</p>`

  // i18next-parser: dynamic translation keys
  // t('ecosystem.futureOfTrading')
  // t('protocols.receiveEmissionsDescription')
  // t('protocols.protocolWhitelistingDescription')
  // t('protocols.gaugeVotingDescription')

  const protocolsData = [
    {
      icon: 'check',
      title: t('protocols.receiveEmissionsTitle'),
      description: t('protocols.receiveEmissionsDescription', { symbol: currentProject.veNft.symbol }),
      heading: t('protocols.step1'),
    },
    {
      icon: 'dollar',
      title: t('protocols.protocolWhitelistingTitle'),
      description: t('protocols.protocolWhitelistingDescription'),
      heading: t('protocols.step2'),
    },
    {
      icon: 'present',
      title: t('protocols.gaugeVotingTitle'),
      description: t('protocols.gaugeVotingDescription', { symbol: currentProject.veNft.symbol }),
      heading: t('protocols.step3'),
    },
  ]
  const defaultHowItWorksDescription = t('ecosystem.futureOfTrading', {
    title: currentProject.title,
    chain: currentProject.chain.name.split(' ')[0],
  })
  const howItWorksDescription = currentProject.homeContent.howItWorks || defaultHowItWorksDescription
  return (
    <div className='mx-auto flex flex-col items-center justify-center lg:max-w-[1171px] xl:flex-row xl:items-start xl:space-x-[151px]'>
      <div className='mt-24 flex w-full max-w-[313px] flex-col items-center justify-center lg:mt-[100px] lg:max-w-[368px] xl:items-start xl:justify-start '>
        <Heading
          heading={t('Collaborative Liquidity Layer')}
          title={t('HOW IT WORKS')}
          wrapperStyles='items-center xl:items-start z-10'
          headingExtraSytles='text-center xl:text-start'
        />
        <p
          className='mt-6 text-center leading-6 text-neutral-300 xl:text-start'
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: howItWorksDescription }}
        />
        <TrailingButton
          className='mt-7 lg:mt-12'
          onClick={() => {
            window.open(currentProject.homeContent.tokenimicsUrl, '_blank')
          }}
        >
          {t('ecosystem.tokenomicsButton', { token: currentProject.token.name })}
        </TrailingButton>
      </div>

      <div className='relative mt-7 flex h-full w-full max-w-[652px] items-center justify-center xl:mt-0'>
        <div className='stats-blob absolute h-[300px] w-[400px] rounded-full bg-opacity-[0.45] blur-[264px] filter' />
        <div className='w-full px-5 xl:px-0'>
          <div className='w-full rounded-[28px] border border-neutral-100/[0.06] bg-neutral-800/[0.06] p-4 backdrop-blur-[20px]'>
            <div className='relative min-h-[682px] w-full overflow-hidden rounded-2xl border border-neutral-900 bg-neutral-950/70 lg:min-h-[735px]'>
              <div className='relative z-10 flex w-full overflow-auto'>
                <div
                  onClick={() => {
                    setTradingData('Tokenomics')
                  }}
                  className={cn(
                    'flex flex-1 cursor-pointer items-center justify-center space-x-2 whitespace-nowrap px-4 py-4 text-sm md:px-12 md:text-base',
                    tradingData !== 'Tokenomics' &&
                      `${
                        tradingData === 'Protocol System'
                          ? 'rounded-bl-2xl border-l-neutral-900 border-r-transparent'
                          : 'rounded-br-2xl border-l-transparent border-r-neutral-900'
                      } border-b border-l border-r border-b-neutral-900 bg-neutral-950 text-white/[0.25]`,
                  )}
                >
                  <div className='flex h-5 w-5 flex-col items-center justify-center rounded-[5.143px] border border-neutral-100/[0.05] bg-neutral-100/[0.04] md:h-6 md:w-6'>
                    <div
                      className={cn(
                        'relative flex h-[17.143px] w-[17.143px] flex-col items-center justify-center overflow-hidden rounded-[3.429px]',
                        tradingData === 'Tokenomics' ? 'relative bg-primary-600' : 'bg-neutral-100/[0.12]',
                      )}
                    >
                      <div
                        className={cn(
                          'absolute bottom-0 h-2 w-full',
                          tradingData === 'Tokenomics' ? 'background-blur-fill opacity-1' : 'opacity-0',
                        )}
                      />
                      <svg width={10} height={12} viewBox='0 0 10 12' fill='none' xmlns='http://www.w3.org/2000/svg'>
                        <rect
                          x='0.713989'
                          y='5.57147'
                          width='1.71429'
                          height={6}
                          rx='0.857143'
                          fill='url(#paint0_linear_1794_7335)'
                          fillOpacity='1'
                        />
                        <rect
                          x='4.14258'
                          y='3.00006'
                          width='1.71429'
                          height='8.57143'
                          rx='0.857143'
                          fill='url(#paint1_linear_1794_7335)'
                          fillOpacity='1'
                        />
                        <rect
                          x='7.57117'
                          y='0.857178'
                          width='1.71429'
                          height='10.7143'
                          rx='0.857143'
                          fill='url(#paint2_linear_1794_7335)'
                          fillOpacity='1'
                        />
                        <defs>
                          <linearGradient
                            id='paint0_linear_1794_7335'
                            x1='1.57113'
                            y1='5.57147'
                            x2='1.57113'
                            y2='11.5715'
                            gradientUnits='userSpaceOnUse'
                          >
                            <stop stopColor='currentColor' />
                            <stop offset={1} stopColor='currentColor' stopOpacity='0.57' />
                          </linearGradient>
                          <linearGradient
                            id='paint1_linear_1794_7335'
                            x1='4.99972'
                            y1='3.00006'
                            x2='4.99972'
                            y2='11.5715'
                            gradientUnits='userSpaceOnUse'
                          >
                            <stop stopColor='currentColor' />
                            <stop offset={1} stopColor='currentColor' stopOpacity='0.57' />
                          </linearGradient>
                          <linearGradient
                            id='paint2_linear_1794_7335'
                            x1='8.42831'
                            y1='0.857178'
                            x2='8.42831'
                            y2='11.5715'
                            gradientUnits='userSpaceOnUse'
                          >
                            <stop stopColor='currentColor' />
                            <stop offset={1} stopColor='currentColor' stopOpacity='0.57' />
                          </linearGradient>
                        </defs>
                      </svg>
                    </div>
                  </div>
                  <span className='truncate'>{t(`${currentProject.token.symbol} Tokenomics`)}</span>
                </div>
                <div
                  onClick={() => {
                    setTradingData('Protocols')
                  }}
                  className={cn(
                    'flex flex-1 cursor-pointer items-center justify-center space-x-2 whitespace-nowrap px-4 py-4 text-sm md:px-12 md:text-base',
                    tradingData !== 'Protocols' &&
                      `${tradingData === 'Protocol System' ? 'rounded-bl-none' : 'rounded-bl-2xl'}
                      rounded-tr-2xl border-b border-l border-neutral-900 bg-neutral-950 text-white/[0.25]`,
                  )}
                >
                  <div className='flex h-5 w-5 flex-col items-center justify-center rounded-[5.143px] border border-neutral-100/[0.05] bg-neutral-100/[0.04] md:h-6 md:w-6'>
                    <div
                      className={cn(
                        'relative flex h-[17.143px] w-[17.143px] flex-col items-center justify-center overflow-hidden rounded-[3.429px]',
                        tradingData === 'Protocols' ? 'relative bg-primary-600' : 'bg-neutral-100/[0.12]',
                      )}
                    >
                      <div
                        className={cn(
                          'absolute bottom-0 h-2 w-full',
                          tradingData === 'Protocols' ? 'background-blur-fill opacity-1' : 'opacity-0',
                        )}
                      />
                      <svg width={14} height={12} viewBox='0 0 14 12' fill='none' xmlns='http://www.w3.org/2000/svg'>
                        <path
                          fillRule='evenodd'
                          clipRule='evenodd'
                          d='M5.82157 0.646997C6.07858 0.510309 6.36999 0.438354 6.66663 0.438354C6.96326 0.438354 7.25467 0.510309 7.51168 0.646997L7.51298 0.64769L11.3046 2.64768C11.5123 2.75834 11.6915 2.90814 11.831 3.08666C11.8658 3.11954 11.8968 3.15692 11.9229 3.19854C11.9453 3.23424 11.9629 3.27127 11.976 3.309C12.0907 3.52326 12.1507 3.75938 12.151 3.99925V7.99983C12.1507 8.27383 12.0723 8.54352 11.9238 8.78075C11.7752 9.01797 11.5617 9.21496 11.3046 9.35197L11.3023 9.35322L7.51298 11.352L7.51169 11.3527C7.33624 11.446 7.14474 11.5091 6.94649 11.5398C6.86269 11.5799 6.76752 11.6025 6.66663 11.6025C6.56573 11.6025 6.47056 11.5799 6.38676 11.5398C6.18851 11.5091 5.99702 11.446 5.82156 11.3527L5.82027 11.352L2.03096 9.35321L2.02861 9.35197C1.77154 9.21496 1.55802 9.01797 1.40946 8.78075C1.26091 8.54352 1.18256 8.27441 1.18225 8.00041V3.99983C1.18252 3.7598 1.24268 3.52308 1.35746 3.30859C1.37055 3.271 1.38815 3.23411 1.41044 3.19854C1.43644 3.15706 1.46729 3.11979 1.50196 3.08699C1.64153 2.90832 1.82084 2.75841 2.02861 2.64769L2.03096 2.64644L5.82157 0.646997ZM7.276 10.1812L10.6953 8.37769L10.6962 8.37718C10.7678 8.33884 10.8272 8.28388 10.8686 8.21775C10.9101 8.15146 10.9321 8.07627 10.9323 7.99971L10.9323 4.37735L7.276 6.32967V10.1812ZM6.05725 6.32962V10.1813L2.63798 8.37769L2.63704 8.37718C2.56548 8.33885 2.50603 8.28388 2.46462 8.21775C2.42307 8.15139 2.40113 8.07613 2.401 7.99949V4.3773L6.05725 6.32962ZM6.9036 1.62197L10.3017 3.41437L6.66667 5.35536L3.0316 3.41435L6.4273 1.62322L6.42965 1.62197C6.5017 1.58357 6.58343 1.56335 6.66663 1.56335C6.74982 1.56335 6.83155 1.58357 6.9036 1.62197Z'
                          fill='currentColor'
                          fillOpacity='1'
                        />
                      </svg>
                    </div>
                  </div>
                  <span className='truncate'>{t('Protocols')}</span>
                </div>
              </div>
              <div
                style={{
                  background: `radial-gradient(74.35% 74.35% at 50% 50%, rgba(0, 0, 0, 0) 0%, ${currentColors.neutral[950]} 100%)`,
                }}
                className='pointer-events-none absolute inset-0 z-[9] h-full w-full'
              />
              <motion.span
                className='absolute inset-0 z-0 inline-block'
                animate={{
                  opacity: 0.9,
                }}
                initial={{
                  opacity: 0.4,
                }}
                transition={{
                  duration: 1.2,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  repeatType: 'reverse',
                }}
              >
                <HomeImage alt='dotted' src='/images/home/ecosystem/dots.png' className='h-full w-full' />
              </motion.span>
              <div className='relative z-10 rounded-2xl py-8 xl:p-10'>
                {tradingDataObject[tradingData]?.description && (
                  <div className='w-full px-6 xl:px-0'>
                    <div className='border-l-2 border-primary-600 pl-5 font-medium leading-6 xl:text-xl xl:leading-7'>
                      {t(tradingDataObject[tradingData]?.description)}
                    </div>
                  </div>
                )}
                <div
                  className={cn(
                    'relative z-10 flex flex-col items-center justify-center px-6 xl:px-0',
                    tradingData === 'Protocols' ? '' : 'mt-[33px] lg:mt-[38px]',
                  )}
                >
                  {tradingData === 'Protocol System' && (
                    <div className='w-full rounded-2xl bg-neutral-100/[0.02] px-5 py-[42px] xl:px-[65.5px] xl:py-[55px]'>
                      <p
                        className='font-aeonik-fono hidden leading-7 xl:block'
                        // eslint-disable-next-line react/no-danger
                        dangerouslySetInnerHTML={{ __html: codeHtml }}
                      />
                      <p
                        className='font-aeonik-fono text-[13px] leading-6 xl:hidden'
                        // eslint-disable-next-line react/no-danger
                        dangerouslySetInnerHTML={{ __html: codeHtmlMobile }}
                      />
                    </div>
                  )}
                  {tradingData === 'Tokenomics' && <TokenomicsIllustration />}
                  {tradingData === 'Protocols' && (
                    <div className='mt-5 flex w-full flex-col lg:space-y-6'>
                      {protocolsData.map((protocol, index) => (
                        <div
                          key={index}
                          className={cn(
                            'w-full',
                            index === protocolsData.length - 1
                              ? ''
                              : 'border-b border-neutral-800 pb-7 lg:border-none lg:pb-8',
                          )}
                        >
                          <div
                            className={cn(
                              index > 0 ? 'mt-7 lg:mt-0' : '',
                              'flex items-center space-x-12 xl:space-x-[60px]',
                            )}
                          >
                            <div className='relative !w-12 xl:w-full xl:min-w-[78px]'>
                              <div className='absolute -top-1 right-0 h-6 w-6 bg-primary-300/25 opacity-[0.45] blur-md filter lg:-right-4 lg:w-[42px]' />
                              <div className='absolute bottom-1 right-0 h-3.5 w-3.5 bg-primary-600/45 opacity-[0.45] blur-md filter lg:-right-2 lg:h-6 lg:w-6' />
                              <EC22 icon={protocol.icon} />
                            </div>
                            <div className='w-full max-w-[333px]'>
                              <Heading
                                titleExtraStyles='!text-sm !font-figtree'
                                headingExtraSytles='!text-base lg:!text-xl font-medium !leading-6 w-full'
                                title={t(protocol.heading)}
                                heading={t(protocol.title)}
                              />
                              <p className='mt-1 text-[13px] leading-5 text-neutral-100/[0.45] xl:text-sm'>
                                {t(protocol.description)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
