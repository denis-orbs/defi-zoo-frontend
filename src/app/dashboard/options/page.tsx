'use client'

import BigNumber from 'bignumber.js'
import { useSearchParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import React, { useCallback, useMemo } from 'react'

import OptionsSwap from '@/app/dashboard/options/optionsSwap'
import Box from '@/components/box'
import { TertiaryButton } from '@/components/buttons/Button'
import CircleImage from '@/components/image/CircleImage'
import { Paragraph, TextHeading } from '@/components/typography'

import { cn, formatAmount, goToDoc } from '@/lib/utils'
import { useProtocolTokens } from '@/state/assets'
import { useClaimAllGaugeRewards, usePools } from '@/state/pools'

export default function OptionsPage() {
  const { currentProject } = useProject()
  const { data: pools } = usePools()
  const { protocolToken, optionsToken, bribeToken } = useProtocolTokens()
  const farmedPools = pools.filter(item => item?.account?.gaugeEarned?.gt(0) ?? false)
  const { mutate: onGaugeAllHarvest, isPending: pendingAll } = useClaimAllGaugeRewards()
  const t = useTranslations()
  const searchParams = useSearchParams()

  const totalFarmed = useMemo(
    () => pools?.reduce((sum, curr) => sum.plus(curr?.account?.gaugeEarned ?? new BigNumber(0)), new BigNumber(0)),
    [pools],
  )

  // Get swap configuration based on URL
  const swapConfig = useMemo(() => {
    const type = searchParams.get('type')
    const configs = {
      protocol: {
        input: currentProject.oToken.symbol,
        output: currentProject.token.symbol,
      },
      options: {
        input: currentProject.oToken.symbol,
        output: currentProject.veNft.symbol,
      },
      bribe: {
        input: currentProject.bToken.symbol,
        output: currentProject.veNft.symbol,
      },
      default: {
        input: currentProject.oToken.symbol,
        output: currentProject.veNft.symbol,
      },
    }
    return configs[type] || configs.default
  }, [
    searchParams,
    currentProject.bToken.symbol,
    currentProject.oToken.symbol,
    currentProject.token.symbol,
    currentProject.veNft.symbol,
  ])

  // Function to handle holdings divs clicks
  const handleHoldingsClick = useCallback((type: 'protocol' | 'options' | 'bribe') => {
    const newSearchParams = new URLSearchParams(window.location.search)
    newSearchParams.set('type', type)
    window.history.replaceState(null, '', `?${newSearchParams.toString()}`)
    window.dispatchEvent(new Event('popstate'))
  }, [])

  const currentType = searchParams.get('type') || 'options'

  const totalFarmed = useMemo(
    () =>
      farmedPools?.reduce((sum, curr) => sum.plus(curr?.account?.gaugeEarned ?? new BigNumber(0)), new BigNumber(0)),
    [farmedPools],
  )

  return (
    <div className='mx-auto flex w-full max-w-[1440px] flex-col gap-6'>
      <div className='flex flex-col gap-4'>
        <h2>{t('Options')}</h2>
        <div className='flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between'>
          <Paragraph className='text-neutral-400'>
            Use your <span className='text-primary-600'>{currentProject.oToken.name}</span> (
            {currentProject.oToken.symbol}) and <span className='text-primary-600'>{currentProject.bToken.name}</span> (
            {currentProject.bToken.symbol}) rewards, to increase your {currentProject.veNft.symbol} and{' '}
            {currentProject.token.symbol} holdings.
          </Paragraph>
          <TertiaryButton
            className='min-w-fit'
            onClick={() => goToDoc(`${currentProject.socials.docs}/tokenomics/otokenomics`)}
          >
            {t('Learn More')}
          </TertiaryButton>
        </div>
      </div>

      {/* Holdings Grid */}
      <div className='grid grid-cols-2 gap-4 sm:grid-cols-4'>
        <Box
          className='hidden cursor-pointer flex-col gap-2 transition-colors hover:bg-neutral-800 sm:flex'
          onClick={() => handleHoldingsClick('protocol')}
        >
          <div className='flex items-center gap-1'>
            <CircleImage className='h-4 w-4 md:h-5 md:w-5' src={currentProject.token.logoURI} alt='token logo' />
            <TextHeading className='text-base md:text-xl lg:text-2xl'>
              {formatAmount(protocolToken?.formattedBalance || 0, false, 1)}
            </TextHeading>
          </div>
          <Paragraph className='text-[10px] md:text-xs'>{`${currentProject.token.symbol} Holdings`}</Paragraph>
        </Box>
        <Box
          className='flex cursor-pointer flex-col gap-2 transition-colors hover:bg-neutral-800'
          onClick={() => handleHoldingsClick('options')}
        >
          <div className='flex items-center gap-1'>
            <CircleImage className='h-4 w-4 md:h-5 md:w-5' src={currentProject.oToken.logoURI} alt='oToken logo' />
            <TextHeading className='text-base md:text-xl lg:text-2xl'>
              {formatAmount(optionsToken?.formattedBalance || 0, false, 1)}
            </TextHeading>
          </div>
          <Paragraph className='text-[10px] md:text-xs'>{`${currentProject.oToken.symbol} Holdings`}</Paragraph>
        </Box>
        <Box className='hidden flex-col gap-2 sm:flex'>
          <div className='flex items-center gap-1'>
            <CircleImage className='h-4 w-4 md:h-5 md:w-5' src={currentProject.oToken.logoURI} alt='oToken logo' />
            <TextHeading className='text-base md:text-xl lg:text-2xl'>
              {formatAmount(totalFarmed, false, 1)}
            </TextHeading>
          </div>
          <div className='flex items-center justify-between'>
            <Paragraph className='text-[10px] md:text-xs'>Unclaimed {currentProject.oToken.symbol}</Paragraph>
            {farmedPools.length > 0 && (
              <div
                className={cn(
                  'cursor-pointer text-[10px] font-medium text-primary-600 transition-all duration-150 ease-out hover:text-primary-700 md:text-xs',
                  pendingAll && 'text-neutral-700',
                )}
                onClick={() => {
                  if (!pendingAll) {
                    onGaugeAllHarvest({
                      gaugeAddresses: farmedPools.map(pool => pool.gauge.address),
                    })
                  }
                }}
              >
                {t('Claim')}
              </div>
            )}
          </div>
        </Box>
        <Box
          className='flex cursor-pointer flex-col gap-2 transition-colors hover:bg-neutral-800'
          onClick={() => handleHoldingsClick('bribe')}
        >
          <div className='flex items-center gap-1'>
            <CircleImage className='h-4 w-4 md:h-5 md:w-5' src={currentProject.bToken.logoURI} alt='bToken logo' />
            <TextHeading className='text-base md:text-xl lg:text-2xl'>
              {formatAmount(bribeToken?.formattedBalance || 0, false, 1)}
            </TextHeading>
          </div>
          <Paragraph className='text-[10px] md:text-xs'>{`${currentProject.bToken.symbol} Holdings`}</Paragraph>
        </Box>
      </div>

      {/* Mobile/Tablet OptionsSwap */}
      <div className='flex w-full flex-col gap-6 lg:hidden'>
        <OptionsSwap initialInputSymbol={swapConfig.input} initialOutputSymbol={swapConfig.output} />
      </div>

      {/* Desktop Layout */}
      <div className='hidden flex-col gap-6 lg:flex lg:flex-row lg:items-start'>
        <div className='w-full lg:sticky lg:top-[200px] lg:order-1 lg:w-[40%] 2xl:w-[40%]'>
          <OptionsSwap initialInputSymbol={swapConfig.input} initialOutputSymbol={swapConfig.output} />
        </div>
        <div className='flex flex-1 flex-col gap-6 lg:order-2 lg:w-[60%] 2xl:w-[60%]'>
          <div className='flex flex-col gap-6 rounded-2xl bg-neutral-900 p-6'>
            <TextHeading className='text-xl font-medium'>
              {currentProject.oToken.name} - Emissions Options Token
            </TextHeading>

            <div className='grid gap-4 lg:grid-cols-1'>
              <div
                className={cn(
                  'flex cursor-pointer flex-col gap-2 rounded-xl border-transparent bg-neutral-800/50 p-4 transition-colors hover:bg-neutral-700/50',
                  currentType === 'protocol' && 'ring-2 ring-primary-500',
                )}
                onClick={() => handleHoldingsClick('protocol')}
              >
                <TextHeading className='text-lg'>
                  Redeem {currentProject.oToken.symbol} for {currentProject.token.symbol}
                </TextHeading>
                <Paragraph className='text-sm text-neutral-400'>
                  Exchange {currentProject.oToken.name} for {currentProject.token.name} at a discounted rate.
                </Paragraph>
              </div>

              <div
                className={cn(
                  'flex cursor-pointer flex-col gap-2 rounded-xl border-transparent bg-neutral-800/50 p-4 transition-colors hover:bg-neutral-700/50',
                  currentType === 'options' && 'ring-2 ring-primary-500',
                )}
                onClick={() => handleHoldingsClick('options')}
              >
                <TextHeading className='text-lg'>
                  Redeem {currentProject.oToken.symbol} for {currentProject.veNft.symbol}
                </TextHeading>
                <Paragraph className='text-sm text-neutral-400'>
                  Exchange {currentProject.oToken.name} for {currentProject.veNft.symbol} with 1:1 rate.
                </Paragraph>
              </div>

              <div
                className={cn(
                  'flex cursor-pointer flex-col gap-2 rounded-xl border-transparent bg-neutral-800/50 p-4 transition-colors hover:bg-neutral-700/50',
                  currentType === 'bribe' && 'ring-2 ring-primary-500',
                )}
                onClick={() => handleHoldingsClick('bribe')}
              >
                <TextHeading className='text-lg'>
                  Redeem {currentProject.bToken.symbol} for {currentProject.veNft.symbol}
                </TextHeading>
                <Paragraph className='text-sm text-neutral-400'>
                  Convert bribe {currentProject.veNft.symbol} into {currentProject.veNft.symbol}.
                </Paragraph>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
