'use client'

import React, { useEffect, useState } from 'react'

import { useProject } from '@/context/ProjectProvider'

function Bridge() {
  const { currentColors, currentProject } = useProject()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    setIsLoading(true)
  }, [currentProject])

  const iframeConfig = {
    integratorId: 'squid-swap-widget',
    companyName: currentProject.title,
    style: {
      neutralContent: currentColors.neutral[600],
      baseContent: currentColors.neutral[50],
      base100: currentColors.neutral[900],
      base200: currentColors.neutral[800],
      base300: currentColors.neutral[900],
      error: currentColors.error[500],
      warning: currentColors.warn[500],
      success: currentColors.success[500],
      primary: currentColors.primary[500],
      secondary: currentColors.primary[500],
      secondaryContent: currentColors.neutral[900],
      neutral: currentColors.neutral[900],
      roundedBtn: '20px',
      roundedCornerBtn: '999px',
      roundedBox: '30px',
      roundedDropDown: '7px',
    },
    slippage: 1.5,
    infiniteApproval: false,
    enableExpress: true,
    apiUrl: 'https://api.squidrouter.com',
    mainLogoUrl: currentProject.branding.logoUri,
    comingSoonChainIds: [],
    titles: {
      swap: 'Swap',
      settings: 'Settings',
      wallets: 'Wallets',
      tokens: 'Select Token',
      chains: 'Select Chain',
      history: 'History',
      transaction: 'Transaction',
      allTokens: 'Select Token',
      destination: 'Destination address',
      depositAddress: 'Deposit address',
      seimetamask: 'Important message!',
    },
    priceImpactWarnings: {
      warning: 3,
      critical: 5,
    },
    environment: 'mainnet',
    showOnRampLink: true,
    defaultTokens: [],
    iframeBackgroundColorHex: currentColors.neutral[900],
    loadPreviousStateFromLocalStorage: true,
    initialFromChainId: 1,
    initialToChainId: currentProject.chain.id,
    initialAssets: {},
  }
  const containerStyles = 'h-[720px] w-full max-w-[440px] rounded-[1.875rem] border-2'

  const encodedConfig = encodeURIComponent(JSON.stringify(iframeConfig))
  const src = `https://widget.squidrouter.com/iframe?config=${encodedConfig}`

  return (
    <main className='relative flex min-h-screen flex-col'>
      <section>
        <div className='swap-bg fixed left-0 right-0 mx-auto' />
        <div className='layout'>
          <div className='flex w-full flex-col items-center'>
            <div className='flex w-full min-w-0 flex-col items-center md:w-[448px] 2xl:w-[480px]'>
              <div className='mb-6 text-center'>
                <h2 className='mb-2 text-2xl font-semibold'>Bridge</h2>
                <p className='text-neutral-400'>
                  Seamlessly bridge your assets to {currentProject.chain.name} using our cross-chain swap
                </p>
              </div>
              {isLoading && (
                <div
                  className={`relative ${containerStyles} animate-pulse rounded-[1.875rem] bg-neutral-800/50`}
                  style={{ borderColor: currentColors.neutral[800] }}
                >
                  <div className='flex h-full flex-col p-8'>
                    {/* Header with title and buttons */}
                    <div className='mb-8 flex items-center justify-between'>
                      <div className='h-8 w-24 rounded-lg bg-neutral-700/50' /> {/* "Swap" text */}
                      <div className='flex gap-3'>
                        <div className='h-10 w-10 rounded-full bg-neutral-700/50' /> {/* History button */}
                        <div className='h-10 w-10 rounded-full bg-neutral-700/50' /> {/* Settings button */}
                      </div>
                    </div>

                    {/* From section */}
                    <div className='mb-2'>
                      <div className='mb-4 h-6 w-16 rounded bg-neutral-700/50' /> {/* "From" text */}
                      <div className='h-32 w-full rounded-xl bg-neutral-700/30 p-4'>
                        {' '}
                        {/* From container */}
                        <div className='mb-4 flex justify-between'>
                          <div className='h-12 w-1/3 rounded-lg bg-neutral-700/50' /> {/* Chain selector */}
                          <div className='h-12 w-1/3 rounded-lg bg-neutral-700/50' /> {/* Token selector */}
                        </div>
                        <div className='h-8 w-1/4 rounded bg-neutral-700/50' /> {/* Amount */}
                      </div>
                    </div>

                    {/* To section */}
                    <div className='mb-2'>
                      <div className='mb-4 h-6 w-16 rounded bg-neutral-700/50' /> {/* "To" text */}
                      <div className='h-32 w-full rounded-xl bg-neutral-700/30 p-4'>
                        {' '}
                        {/* To container */}
                        <div className='mb-4 flex justify-between'>
                          <div className='h-12 w-1/3 rounded-lg bg-neutral-700/50' /> {/* Chain selector */}
                          <div className='h-12 w-1/3 rounded-lg bg-neutral-700/50' /> {/* Token selector */}
                        </div>
                        <div className='h-8 w-1/4 rounded bg-neutral-700/50' /> {/* Amount */}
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
                className={`transition-opacity duration-300 ${containerStyles} ${isLoading ? 'opacity-0' : 'opacity-100'}`}
                style={{ borderColor: currentColors.neutral[800] }}
                onLoad={() => setIsLoading(false)}
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}

export default Bridge
