'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAccount } from 'wagmi'

import Footer from '@/components/common/Footer'
import { useProject } from '@/context/ProjectProvider'
import { ArrowExternal } from '@/svgs'

const Blockend = dynamic(() => import('@blockend/widget'), {
  ssr: false,
}) as any

function Bridge() {
  const { t } = useTranslation()
  const { currentColors, currentProject } = useProject()
  const { chainId: accountChainId } = useAccount()
  const [fromChainId, setFromChainId] = useState(accountChainId ?? 1)

  useEffect(() => {
    setFromChainId(accountChainId ?? 1)
  }, [accountChainId])

  useEffect(() => {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = 'https://unpkg.com/@blockend/widget/dist/style.css'
    document.head.appendChild(link)

    return () => {
      if (document.head.contains(link)) {
        document.head.removeChild(link)
      }
    }
  }, [])

  // Dynamically build the Blockend widget configuration
  const configuration = {
    containerStyle: {
      background: currentColors.neutral[900],
      border: `3px solid ${currentColors.neutral[50]}`,
      boxShadow: '1px 1px 7px 5px rgb(255,255,255,0.1)',
    },
    headingText: ' ',
    headingContainerStyles: {
      transform: 'skewX(0deg)',
      backgroundImage: `url(${currentProject.branding.logoUri})`,
      backgroundSize: '72px',
      backgroundRepeat: 'no-repeat',
      backgroundPosition: '24px center',
      paddingLeft: '120px',
      alignItems: 'center',
    },
    gradientStyle: {
      background: `linear-gradient(${currentColors.primary[500]}, ${currentColors.primary[600]})`,
      spinnerColor: currentColors.primary[500],
      stopColor: currentColors.primary[600],
    },
    theme: 'dark',
    customTheme: {
      text: {
        primary: currentColors.neutral[50],
        secondary: currentColors.neutral[200],
        placeholder: currentColors.neutral[500],
        success: currentColors.success[500],
        error: currentColors.error[500],
      },
      background: {
        container: currentColors.neutral[900],
        secondary: currentColors.neutral[100],
        card: currentColors.neutral[900],
        networkCard: currentColors.neutral[100],
        loaderbar: currentColors.neutral[100],
        coin: currentColors.neutral[200],
        rewards: currentColors.neutral[200],
      },
      border: {
        primary: currentColors.neutral[200],
        inputHighlight: currentColors.primary[500],
      },
      fontFamily: 'Geist, sans-serif',
      shadow: {
        boxShadow: '1px 1px 7px 5px rgb(255,255,255,0.1)',
      },
    },
    integratorId: '01JXG1K3WSXGKGYBJEV9Q8DT4D',
    defaultChains: {
      from: { chainId: fromChainId.toString() }, // Ethereum mainnet
      to: { chainId: String(currentProject.chain.id) },
    },
    defaultTokens: {
      from: { tokenAddress: '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee' },
      to: { tokenAddress: '0xeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee' },
    },
  }

  return (
    <main className='relative flex min-h-screen flex-col'>
      <section>
        <div className='swap-bg fixed left-0 right-0 mx-auto' />
        <div className='layout'>
          <div
            className='flex w-full flex-col'
            style={{ height: `${currentProject.externalBridge ? '60vh' : 'auto'}` }}
          >
            <h1 className='mb-6 text-center text-3xl font-semibold'>{t('Bridge')}</h1>
            {/* Main content container */}
            <div className='flex w-full flex-col items-center gap-8 lg:flex-row lg:items-start lg:justify-center'>
              {/* Left column - Blockend Widget */}
              <div className={`w-full ${!currentProject.bridgePartners?.length ? 'max-w-[480px]' : 'max-w-[480px]'}`}>
                <div className='flex w-full flex-col items-center'>
                  <div className='mb-4 h-[72px] text-center'>
                    <h2 className='mb-2 text-xl font-semibold'>{t('Cross-Chain Swap')}</h2>
                    <p className='text-neutral-400'>{t('Seamlessly bridge your assets with our cross-chain swap')}</p>
                  </div>
                  {currentProject.externalBridge ? (
                    <a
                      href={currentProject.externalBridge}
                      target='_blank'
                      rel='noopener noreferrer'
                      className='flex items-center gap-2'
                    >
                      <span className='text-md text-neutral-200' style={{ opacity: 0.7 }}>
                        Go to the bridge
                      </span>

                      <ArrowExternal className='h-3 w-3' />
                    </a>
                  ) : (
                    <Blockend configuration={configuration} />
                  )}
                </div>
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
      {/* Place Footer at the bottom */}
      <Footer />
    </main>
  )
}

export default Bridge
