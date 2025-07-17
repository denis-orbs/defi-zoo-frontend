import Image from 'next/image'
import { zeroAddress } from 'viem'
import { useChainId } from 'wagmi'

import BraveaSocialLinks from '@/components/social-links/BraveaSocialLinks'
import { Paragraph, TextHeading } from '@/components/typography'
import { SupportedChainIds } from '@/config/chains'
import { getIdoConfig } from '@/config/ido'
import { formatAmount } from '@/lib/utils'
import { Crowdsale } from '@/state/crowdsale/types'

import { IdoProgressComponent } from './IdoProgressComponent'
import { IdoTimerComponent } from './IdoTimerComponent'

interface IdoHeaderComponentProps {
  crowdsale?: Crowdsale
}

export function IdoHeaderComponent({ crowdsale }: IdoHeaderComponentProps) {
  // Get IDO config for the active chain
  const chainId = useChainId()
  const idoConfig = getIdoConfig(chainId as SupportedChainIds)

  // Get token symbols for display - prefer crowdsale data, fallback to config
  const offeringSymbol = crowdsale?.offeringToken?.symbol || idoConfig?.offeringToken?.symbol || 'Token'
  const paymentSymbol = crowdsale?.paymentToken?.symbol

  // Check if sale has started (for server-side rendering)
  const currentTime = Math.floor(Date.now() / 1000)
  const startTime =
    crowdsale?.startTime || (idoConfig?.startDate ? Math.floor(idoConfig.startDate.getTime() / 1000) : undefined)
  const saleStarted = startTime ? currentTime >= startTime : false

  return (
    <div className='relative mb-4 overflow-hidden rounded-b-none rounded-t-xl bg-gradient-to-br from-neutral-800 to-neutral-900 p-0'>
      {/* Banner image section - full width */}
      {idoConfig?.bannerImage && (
        <div className='w-full'>
          <Image
            src={idoConfig.bannerImage}
            alt={idoConfig.title || `${offeringSymbol} IDO`}
            width={1920}
            height={300}
            priority
            className='h-auto w-full'
            style={{
              display: 'block',
              maxWidth: '100%',
            }}
          />
        </div>
      )}

      {/* Content */}
      <div className='px-3 pb-2 pt-2 md:px-6'>
        <div className='mb-6 flex flex-col gap-3'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-4'>
              {/* Sale type badge */}
              {idoConfig?.saleType && (
                <div className='self-start rounded-full bg-primary-900/30 px-3 py-1 text-sm font-medium text-primary-200'>
                  {idoConfig.saleType}
                </div>
              )}

              {/* Bravea Protocol Social Links */}
              <BraveaSocialLinks className='hidden sm:flex' />
            </div>

            {/* Timer in top right - only show if we have start time */}
            {startTime && <IdoTimerComponent crowdsale={crowdsale} />}
          </div>

          {/* Title and description */}
          <TextHeading className='text-3xl md:text-4xl'>
            {idoConfig?.title || `${offeringSymbol} Token Sale`}
          </TextHeading>

          <Paragraph className='max-w-3xl text-neutral-300'>
            {idoConfig?.description || `Participate in our ${offeringSymbol} token sale to get early access to tokens.`}
          </Paragraph>

          {/* Mobile social links - show below description on mobile */}
          <div className='sm:hidden'>
            <BraveaSocialLinks />
          </div>
        </div>

        {/* Token information cards - only show if we have contract data with actual values */}
        {crowdsale && crowdsale.address !== zeroAddress && (
          <div className='mb-4 grid grid-cols-1 gap-4 md:grid-cols-3'>
            {/* Price per token */}
            <div className='rounded-lg bg-neutral-800/40 p-4'>
              <div className='text-xs text-neutral-400'>PRICE PER {offeringSymbol}</div>
              <div className='text-lg font-semibold text-white'>
                {crowdsale.rate ? `${formatAmount(crowdsale.rate, false, 4)} ${paymentSymbol}` : 'TBA'}
              </div>
            </div>

            {/* Total raised */}
            <div className='rounded-lg bg-neutral-800/40 p-4'>
              <div className='text-xs text-neutral-400'>TOTAL RAISED</div>
              <div className='text-lg font-semibold text-white'>
                {crowdsale.commitmentsTotal ? `${formatAmount(crowdsale.commitmentsTotal)} ${paymentSymbol}` : '0'}
              </div>
            </div>

            {/* Funding goal */}
            <div className='rounded-lg bg-neutral-800/40 p-4'>
              <div className='text-xs text-neutral-400'>FUNDING GOAL</div>
              <div className='text-lg font-semibold text-white'>
                {crowdsale.totalTokens &&
                crowdsale.rate &&
                parseFloat(crowdsale.totalTokens) > 0 &&
                parseFloat(crowdsale.rate) > 0
                  ? `${formatAmount((parseFloat(crowdsale.totalTokens) * parseFloat(crowdsale.rate)).toString())} ${paymentSymbol}`
                  : 'TBA'}
              </div>
            </div>
          </div>
        )}

        {/* Progress bar - only show if we have contract data and sale has started */}
        {crowdsale && crowdsale.address !== zeroAddress && saleStarted && (
          <IdoProgressComponent crowdsale={crowdsale} />
        )}
      </div>
    </div>
  )
}
