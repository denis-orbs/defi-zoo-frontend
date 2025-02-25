'use client'

import BigNumber from 'bignumber.js'
import { useSearchParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import React, { useCallback, useMemo } from 'react'

import OptionsSwap from '@/app/dashboard/options/optionsSwap'
import Box from '@/components/box'
import CircleImage from '@/components/image/CircleImage'
import { Paragraph, TextHeading } from '@/components/typography'
import { useProject } from '@/context/ProjectProvider'
import { cn, formatAmount } from '@/lib/utils'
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

  // Get swap configuration based on URL type parameter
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

  // Function to handle holdings box clicks
  const handleHoldingsClick = useCallback((type: 'protocol' | 'options' | 'bribe') => {
    // Update the URL with the selected type
    const newSearchParams = new URLSearchParams(window.location.search)
    newSearchParams.set('type', type)
    window.history.replaceState(null, '', `?${newSearchParams.toString()}`)
    // Force a re-render
    window.dispatchEvent(new Event('popstate'))
  }, [])

  const currentType = searchParams.get('type') || 'options'

  return (
    <div className='mx-auto flex w-full max-w-[1440px] flex-col gap-6'>
      <h2>{t('Options')}</h2>

      {/* Holdings Grid - Now at the top */}
      <div className='hidden grid-cols-2 gap-4 sm:grid xl:grid-cols-4'>
        <Box
          className='flex cursor-pointer flex-col gap-2 transition-colors hover:bg-neutral-800'
          onClick={() => handleHoldingsClick('protocol')}
        >
          <div className='flex items-center gap-1'>
            <CircleImage className='h-5 w-5' src={currentProject.token.logoURI} alt='token logo' />
            <TextHeading className='text-2xl'>{formatAmount(protocolToken?.formattedBalance || 0)}</TextHeading>
          </div>
          <Paragraph className='text-xs'>{`${currentProject.token.symbol} Holdings`}</Paragraph>
        </Box>
        <Box
          className='flex cursor-pointer flex-col gap-2 transition-colors hover:bg-neutral-800'
          onClick={() => handleHoldingsClick('options')}
        >
          <div className='flex items-center gap-1'>
            <CircleImage className='h-5 w-5' src={currentProject.oToken.logoURI} alt='oToken logo' />
            <TextHeading className='text-2xl'>{formatAmount(optionsToken?.formattedBalance || 0)}</TextHeading>
          </div>
          <Paragraph className='text-xs'>{`${currentProject.oToken.symbol} Holdings`}</Paragraph>
        </Box>
        <Box className='flex flex-col gap-2'>
          <div className='flex items-center gap-1'>
            <CircleImage className='h-5 w-5' src={currentProject.oToken.logoURI} alt='oToken logo' />
            <TextHeading className='text-2xl'>{formatAmount(totalFarmed)}</TextHeading>
          </div>
          <div className='flex items-center justify-between'>
            <Paragraph className='text-xs'>Unclaimed {currentProject.oToken.symbol}</Paragraph>
            {farmedPools.length > 0 && (
              <div
                className={cn(
                  'cursor-pointer text-xs font-medium text-primary-600 transition-all duration-150 ease-out hover:text-primary-700',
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
            <CircleImage className='h-5 w-5' src={currentProject.bToken.logoURI} alt='bToken logo' />
            <TextHeading className='text-2xl'>{formatAmount(bribeToken?.formattedBalance || 0)}</TextHeading>
          </div>
          <Paragraph className='text-xs'>{`${currentProject.bToken.symbol} Holdings`}</Paragraph>
        </Box>
      </div>

      <div className='flex flex-col gap-6 lg:flex-row lg:items-start'>
        {/* Left side - Options Swap */}
        <div className='w-full lg:sticky lg:top-[200px] lg:w-[550px]'>
          <OptionsSwap initialInputSymbol={swapConfig.input} initialOutputSymbol={swapConfig.output} />
        </div>

        {/* Right side - Info */}
        <div className='flex flex-1 flex-col gap-6'>
          {/* Info Section */}
          <div className='hidden flex-col gap-6 rounded-2xl bg-neutral-900 p-6 lg:flex'>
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
