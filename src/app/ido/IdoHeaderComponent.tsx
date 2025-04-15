import Image from 'next/image'

import { Paragraph, TextHeading } from '@/components/typography'
import { getIdoConfig } from '@/config/ido'
import { getActiveChainId } from '@/config/utils'
import { formatAmount } from '@/lib/utils'
import { Crowdsale } from '@/state/crowdsale/types'

import { IdoProgressComponent } from './IdoProgressComponent'
import { IdoTimerComponent } from './IdoTimerComponent'

interface IdoHeaderComponentProps {
  crowdsale: Crowdsale
}

export function IdoHeaderComponent({ crowdsale }: IdoHeaderComponentProps) {
  // Get IDO config for the active chain
  const chainId = getActiveChainId()
  const idoConfig = getIdoConfig(chainId)

  // Get token symbols for display
  const offeringSymbol = crowdsale?.offeringToken?.symbol || 'Token'
  const paymentSymbol = crowdsale?.paymentToken?.symbol

  // Check if sale has started (for server-side rendering)
  const currentTime = Math.floor(Date.now() / 1000)
  const saleStarted = currentTime >= (crowdsale?.startTime || 0)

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
            <div>
              {/* Sale type badge */}
              {idoConfig?.saleType && (
                <div className='self-start rounded-full bg-primary-900/30 px-3 py-1 text-sm font-medium text-primary-200'>
                  {idoConfig.saleType}
                </div>
              )}
            </div>

            {/* Timer in top right */}
            <IdoTimerComponent crowdsale={crowdsale} />
          </div>

          {/* Title and description */}
          <TextHeading className='text-3xl md:text-4xl'>
            {idoConfig?.title || `${offeringSymbol} Token Sale`}
          </TextHeading>

          <Paragraph className='max-w-3xl text-neutral-300'>
            {idoConfig?.description || `Participate in our ${offeringSymbol} token sale to get early access to tokens.`}
          </Paragraph>
        </div>

        {/* Token information cards */}
        <div className='mt-6 grid grid-cols-2 gap-3 md:grid-cols-4'>
          {/* Offering token */}
          <div className='flex items-center gap-2 rounded-lg bg-neutral-800/50 p-3 sm:p-4'>
            <div className='flex flex-col gap-1'>
              <Paragraph className='text-2xs text-neutral-400 sm:text-sm'>Offering Token</Paragraph>
              <div className='flex items-center gap-1 sm:gap-2'>
                {crowdsale?.offeringToken?.logoURI ? (
                  <Image
                    src={crowdsale.offeringToken.logoURI}
                    alt={offeringSymbol}
                    width={20}
                    height={20}
                    className='sm:h-6 sm:w-6'
                  />
                ) : (
                  <div className='h-5 w-5 animate-pulse rounded-full bg-neutral-700 sm:h-6 sm:w-6' />
                )}
                <TextHeading className='text-xs sm:text-base'>{offeringSymbol}</TextHeading>
              </div>
            </div>
          </div>

          {/* Payment token */}
          <div className='flex items-center gap-2 rounded-lg bg-neutral-800/50 p-3 sm:p-4'>
            <div className='flex flex-col gap-1'>
              <Paragraph className='text-2xs text-neutral-400 sm:text-sm'>Payment Token</Paragraph>
              <div className='flex items-center gap-1 sm:gap-2'>
                {crowdsale?.paymentToken?.logoURI ? (
                  <Image
                    src={crowdsale.paymentToken.logoURI}
                    alt={paymentSymbol}
                    width={20}
                    height={20}
                    className='sm:h-6 sm:w-6'
                  />
                ) : (
                  <div className='h-5 w-5 animate-pulse rounded-full bg-neutral-700 sm:h-6 sm:w-6' />
                )}
                <TextHeading className='text-xs sm:text-base'>{paymentSymbol}</TextHeading>
              </div>
            </div>
          </div>

          {/* Token price */}
          <div className='flex items-center gap-2 rounded-lg bg-neutral-800/50 p-3 sm:p-4'>
            <div className='flex flex-col gap-1'>
              <Paragraph className='text-2xs text-neutral-400 sm:text-sm'>Token Price</Paragraph>
              {crowdsale?.rate ? (
                <TextHeading className='text-gradient-primary text-xs sm:text-base'>
                  {formatAmount(crowdsale.rate)} {paymentSymbol}
                </TextHeading>
              ) : (
                <div className='h-4 w-20 animate-pulse rounded bg-neutral-700 sm:h-5' />
              )}
            </div>
          </div>

          {/* Total tokens */}
          <div className='flex items-center gap-2 rounded-lg bg-neutral-800/50 p-3 sm:p-4'>
            <div className='flex flex-col gap-1'>
              <Paragraph className='text-2xs text-neutral-400 sm:text-sm'>Total Tokens</Paragraph>
              {crowdsale?.totalTokens ? (
                <TextHeading className='text-gradient-primary text-xs sm:text-base'>
                  {formatAmount(crowdsale.totalTokens)} {offeringSymbol}
                </TextHeading>
              ) : (
                <div className='h-4 w-20 animate-pulse rounded bg-neutral-700 sm:h-5' />
              )}
            </div>
          </div>
        </div>

        {/* Progress bar (only shown when sale has started) */}
        {saleStarted && <IdoProgressComponent crowdsale={crowdsale} className='mt-4' />}
      </div>
    </div>
  )
}
