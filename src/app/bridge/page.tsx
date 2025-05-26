'use client'

import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { FeatureFlag } from '@/config/featureFlag'
import { useProject } from '@/context/ProjectProvider'

function Bridge() {
  const { t } = useTranslation()
  const { currentColors, currentProject, currentFeatures } = useProject()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    setIsLoading(true)
  }, [currentProject])

  const isSquidBridgeEnabled = currentFeatures[FeatureFlag.SquidBridge]

  // Updated configuration for Squid v2 with correct theme structure
  const iframeConfig = {
    integratorId: 'lynex-swap-widget',
    theme: {
      borderRadius: {
        'button-lg-primary': '3.75rem',
        'button-lg-secondary': '3.75rem',
        'button-lg-tertiary': '3.75rem',
        'button-md-primary': '1.25rem',
        'button-md-secondary': '1.25rem',
        'button-md-tertiary': '1.25rem',
        'button-sm-primary': '1.25rem',
        'button-sm-secondary': '1.25rem',
        'button-sm-tertiary': '1.25rem',
        container: '1.875rem',
        input: '9999px',
        'menu-sm': '0.9375rem',
        'menu-lg': '1.25rem',
        modal: '1.875rem',
      },
      fontSize: {
        caption: '0.875rem',
        'body-small': '1.14375rem',
        'body-medium': '1.40625rem',
        'body-large': '1.75625rem',
        'heading-small': '2.1875rem',
        'heading-medium': '3.08125rem',
        'heading-large': '4.40625rem',
      },
      fontWeight: {
        caption: '400',
        'body-small': '400',
        'body-medium': '400',
        'body-large': '400',
        'heading-small': '400',
        'heading-medium': '400',
        'heading-large': '400',
      },
      fontFamily: {
        'squid-main': 'Geist, sans-serif',
      },
      boxShadow: {
        container: '0px 2px 4px 0px rgba(0, 0, 0, 0.20), 0px 5px 50px -1px rgba(0, 0, 0, 0.33)',
      },
      color: {
        'grey-100': currentColors.neutral[50],
        'grey-200': currentColors.neutral[100],
        'grey-300': currentColors.neutral[200],
        'grey-400': currentColors.neutral[300],
        'grey-500': currentColors.neutral[400],
        'grey-600': currentColors.neutral[500],
        'grey-700': currentColors.neutral[600],
        'grey-800': currentColors.neutral[800],
        'grey-900': currentColors.neutral[900],
        'royal-300': currentColors.primary[300],
        'royal-400': currentColors.primary[400],
        'royal-500': currentColors.primary[500],
        'royal-600': currentColors.primary[600],
        'royal-700': currentColors.primary[700],
        'status-positive': currentColors.success[500],
        'status-negative': currentColors.error[500],
        'status-partial': currentColors.warn[500],
        'highlight-700': '#E4FE53',
        'animation-bg': currentColors.primary[500],
        'animation-text': currentColors.neutral[50],
        'button-lg-primary-bg': currentColors.primary[500],
        'button-lg-primary-text': currentColors.neutral[50],
        'button-lg-secondary-bg': currentColors.neutral[50],
        'button-lg-secondary-text': currentColors.neutral[900],
        'button-lg-tertiary-bg': currentColors.neutral[900],
        'button-lg-tertiary-text': currentColors.neutral[200],
        'button-md-primary-bg': currentColors.primary[500],
        'button-md-primary-text': currentColors.neutral[50],
        'button-md-secondary-bg': currentColors.neutral[50],
        'button-md-secondary-text': currentColors.neutral[900],
        'button-md-tertiary-bg': currentColors.neutral[900],
        'button-md-tertiary-text': currentColors.neutral[200],
        'button-sm-primary-bg': currentColors.primary[500],
        'button-sm-primary-text': currentColors.neutral[50],
        'button-sm-secondary-bg': currentColors.neutral[50],
        'button-sm-secondary-text': currentColors.neutral[900],
        'button-sm-tertiary-bg': currentColors.neutral[900],
        'button-sm-tertiary-text': currentColors.neutral[200],
        'input-bg': '#17191C',
        'input-placeholder': currentColors.neutral[500],
        'input-text': currentColors.neutral[200],
        'input-selection': currentColors.neutral[200],
        'menu-bg': '#17191CA8',
        'menu-text': `${currentColors.neutral[50]}A8`,
        'menu-backdrop': `${currentColors.neutral[50]}1A`,
        'modal-backdrop': '#17191C54',
      },
    },
    themeType: 'dark',
    slippage: 1.5,
    apiUrl: 'https://apiplus.squidrouter.com',
    priceImpactWarnings: {
      warning: 3,
      critical: 5,
    },
    iframeBackgroundColorHex: currentColors.neutral[900],
    loadPreviousStateFromLocalStorage: true,
    initialAssets: {
      from: {
        chainId: '1', // Ethereum mainnet
      },
      to: {
        chainId: String(currentProject.chain.id),
      },
    },
  }

  const containerStyles = 'h-[720px] w-full max-w-[440px] rounded-[1.875rem] border-2'
  const encodedConfig = encodeURIComponent(JSON.stringify(iframeConfig))
  const src = `https://studio.squidrouter.com/iframe?config=${encodedConfig}`

  return (
    <main className='relative flex min-h-screen flex-col'>
      <section>
        <div className='swap-bg fixed left-0 right-0 mx-auto' />
        <div className='layout'>
          <div className='flex w-full flex-col'>
            <h1 className='mb-6 text-center text-3xl font-semibold'>{t('Bridge')}</h1>
            {/* Main content container */}
            <div className='flex w-full flex-col items-center gap-8 lg:flex-row lg:items-start lg:justify-center'>
              {/* Left column - Squid Widget */}
              <div className={`w-full ${!currentProject.bridgePartners?.length ? 'max-w-[480px]' : 'max-w-[480px]'}`}>
                {isSquidBridgeEnabled && (
                  <div className='flex w-full flex-col items-center'>
                    <div className='mb-4 h-[72px] text-center'>
                      <h2 className='mb-2 text-xl font-semibold'>{t('Cross-Chain Swap')}</h2>
                      <p className='text-neutral-400'>{t('Seamlessly bridge your assets with our cross-chain swap')}</p>
                    </div>
                    {isLoading && (
                      <div
                        className={`relative ${containerStyles} animate-pulse rounded-[1.875rem] bg-neutral-800/50`}
                        style={{ borderColor: currentColors.neutral[800] }}
                      >
                        <div className='flex h-full flex-col p-8'>
                          {/* Header with title and buttons */}
                          <div className='mb-8 flex items-center justify-between'>
                            <div className='h-8 w-24 rounded-lg bg-neutral-700/50' />
                            <div className='flex gap-3'>
                              <div className='h-10 w-10 rounded-full bg-neutral-700/50' />
                              <div className='h-10 w-10 rounded-full bg-neutral-700/50' />
                            </div>
                          </div>

                          {/* From section */}
                          <div className='mb-2'>
                            <div className='mb-4 h-6 w-16 rounded bg-neutral-700/50' />
                            <div className='h-32 w-full rounded-xl bg-neutral-700/30 p-4'>
                              <div className='mb-4 flex justify-between'>
                                <div className='h-12 w-1/3 rounded-lg bg-neutral-700/50' />
                                <div className='h-12 w-1/3 rounded-lg bg-neutral-700/50' />
                              </div>
                              <div className='h-8 w-1/4 rounded bg-neutral-700/50' />
                            </div>
                          </div>

                          {/* To section */}
                          <div className='mb-2'>
                            <div className='mb-4 h-6 w-16 rounded bg-neutral-700/50' />
                            <div className='h-32 w-full rounded-xl bg-neutral-700/30 p-4'>
                              <div className='mb-4 flex justify-between'>
                                <div className='h-12 w-1/3 rounded-lg bg-neutral-700/50' />
                                <div className='h-12 w-1/3 rounded-lg bg-neutral-700/50' />
                              </div>
                              <div className='h-8 w-1/4 rounded bg-neutral-700/50' />
                            </div>
                          </div>

                          {/* Fee estimate */}
                          <div className='mb-4 h-16 w-full rounded-lg bg-neutral-700/30 p-4'>
                            <div className='h-6 w-1/3 rounded bg-neutral-700/50' />
                          </div>

                          {/* Connect wallet button */}
                          <div className='mt-auto'>
                            <div className='h-14 w-full rounded-lg bg-primary-500/50' />
                          </div>
                        </div>
                      </div>
                    )}

                    <iframe
                      title='squid_widget'
                      src={src}
                      className={`transition-opacity duration-300 ${containerStyles} ${
                        isLoading ? 'opacity-0' : 'opacity-100'
                      }`}
                      style={{ borderColor: currentColors.neutral[800] }}
                      onLoad={() => setIsLoading(false)}
                    />
                  </div>
                )}
              </div>

              {/* Right column - Bridge Partners - Only show if there are partners */}
              {currentProject.bridgePartners?.length > 0 && (
                <div className='mt-8 w-full max-w-[480px] lg:mt-0'>
                  <div className='h-[72px] text-center lg:mb-4'>
                    <h2 className='mb-2 text-xl font-semibold'>{t('Trusted Partners')}</h2>
                    <p className='text-neutral-400'>{t('Alternative bridging solutions from our trusted partners')}</p>
                  </div>
                  <div
                    className='flex h-[720px] w-full flex-col rounded-[1.875rem] border-2 bg-neutral-900/50 p-8 backdrop-blur-sm'
                    style={{ borderColor: currentColors.neutral[800] }}
                  >
                    <div className='flex flex-col gap-2 overflow-y-auto'>
                      {currentProject.bridgePartners.map((partner, index) => (
                        <a
                          key={index}
                          href={partner.link}
                          target='_blank'
                          rel='noopener noreferrer'
                          className='group flex items-center rounded-xl bg-neutral-800/50 p-3 transition-all hover:bg-neutral-800'
                        >
                          {/* Logo with error handling */}
                          <div className='relative mr-3 h-8 w-8 overflow-hidden rounded-full bg-neutral-700/50'>
                            {partner.logo && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={`/images/bridgePartners/${currentProject.title.toLowerCase()}/${partner.logo}`}
                                alt={`${partner.name} logo`}
                                className='h-full w-full object-contain'
                                onError={e => {
                                  // Hide the image on error and show the background
                                  e.currentTarget.style.display = 'none'
                                }}
                              />
                            )}
                          </div>

                          <span className='text-lg font-medium text-neutral-50'>{partner.name}</span>

                          <svg
                            width='16'
                            height='16'
                            viewBox='0 0 24 24'
                            fill='none'
                            stroke='currentColor'
                            strokeWidth='2'
                            strokeLinecap='round'
                            strokeLinejoin='round'
                            className='ml-auto text-neutral-400 transition-colors group-hover:text-primary-500'
                          >
                            <path d='M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6' />
                            <polyline points='15 3 21 3 21 9' />
                            <line x1='10' y1='14' x2='21' y2='3' />
                          </svg>
                        </a>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Bridge
