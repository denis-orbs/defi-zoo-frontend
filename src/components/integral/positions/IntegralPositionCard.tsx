'use client'

import React from 'react'

import Box from '@/components/box'
import { PrimaryButton, SecondaryButton } from '@/components/buttons/Button'
import { TextHeading } from '@/components/typography'
import { cn, formatAmount } from '@/lib/utils'
import { FormattedIntegralPosition } from '@/state/integral/types'

import IntegralPositionNFT from './IntegralPositionNFT'

interface IntegralPositionCardProps {
  position: FormattedIntegralPosition | null
  loading?: boolean
}

// Helper function to calculate price from tick
function calculatePriceFromTick(tick: number): string {
  // Simplified calculation - would need proper math for production
  const price = 1.0001 ** tick
  return formatAmount(price, false, 6)
}

export default function IntegralPositionCard({ position, loading }: IntegralPositionCardProps) {
  if (loading || !position) {
    return (
      <Box className='p-6'>
        <div className='animate-pulse'>
          <div className='mb-4 h-8 w-48 rounded bg-neutral-800' />
          <div className='space-y-4'>
            <div className='h-24 rounded bg-neutral-800' />
            <div className='h-16 rounded bg-neutral-800' />
            <div className='grid grid-cols-2 gap-4'>
              <div className='h-12 rounded bg-neutral-800' />
              <div className='h-12 rounded bg-neutral-800' />
            </div>
          </div>
        </div>
      </Box>
    )
  }

  return (
    <Box className='overflow-hidden'>
      <div className='p-6'>
        {/* Header with NFT */}
        <div className='mb-6 flex items-start justify-between'>
          <div>
            <TextHeading className='text-xl font-bold'>Position #{position.id}</TextHeading>
            <div className='mt-2 flex items-center gap-2'>
              <span
                className={cn(
                  'rounded-full px-2 py-1 text-xs font-medium',
                  position.inRange ? 'bg-green-900/50 text-green-400' : 'bg-red-900/50 text-red-400',
                )}
              >
                {position.inRange ? 'In Range' : 'Out of Range'}
              </span>
            </div>
          </div>

          <IntegralPositionNFT positionId={Number(position.id)} />
        </div>

        {/* Value Section */}
        <div className='mb-6 grid grid-cols-2 gap-4'>
          <div>
            <p className='text-sm text-neutral-400'>Liquidity</p>
            <p className='text-2xl font-bold text-cyan-400'>${formatAmount(position.liquidityUSD, true, 2)}</p>
          </div>
          <div>
            <p className='text-sm text-neutral-400'>APR</p>
            <p className='text-2xl font-bold text-fuchsia-400'>{formatAmount(position.apr, false, 2)}%</p>
          </div>
        </div>

        {/* Fees Section */}
        <div className='mb-6 rounded-lg bg-neutral-900/50 p-4'>
          <div className='mb-2 flex items-center justify-between'>
            <p className='text-sm text-neutral-400'>Uncollected Fees</p>
            <p className='font-medium'>${formatAmount(position.feesUSD, false, 2)}</p>
          </div>
          <PrimaryButton
            className='w-full'
            disabled={position.feesUSD === 0}
            onClick={() => {
              // TODO: Implement fee collection
              console.log('Collect fees for position:', position.id)
            }}
          >
            Collect Fees
          </PrimaryButton>
        </div>

        {/* Token Amounts */}
        <div className='mb-6'>
          <p className='mb-3 text-sm font-medium text-neutral-400'>Token Amounts</p>
          <div className='space-y-2'>
            <div className='flex justify-between'>
              <span>{position.pool.token0.symbol}</span>
              <span>{formatAmount(parseFloat(position.token0Amount), false, 4)}</span>
            </div>
            <div className='flex justify-between'>
              <span>{position.pool.token1.symbol}</span>
              <span>{formatAmount(parseFloat(position.token1Amount), false, 4)}</span>
            </div>
          </div>
        </div>

        {/* Price Range */}
        <div className='mb-6'>
          <p className='mb-3 text-sm font-medium text-neutral-400'>Price Range</p>
          <div className='rounded-lg bg-neutral-900/50 p-3'>
            <div className='mb-2 flex justify-between text-sm'>
              <span>Min Price</span>
              <span>{calculatePriceFromTick(position.tickLower)}</span>
            </div>
            <div className='mb-2 flex justify-between text-sm'>
              <span>Current Price</span>
              <span className='text-primary-600'>{formatAmount(parseFloat(position.pool.token0Price), false, 6)}</span>
            </div>
            <div className='flex justify-between text-sm'>
              <span>Max Price</span>
              <span>{calculatePriceFromTick(position.tickUpper)}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className='grid grid-cols-2 gap-3'>
          <SecondaryButton
            onClick={() => {
              // TODO: Implement increase liquidity
              console.log('Increase liquidity for position:', position.id)
            }}
          >
            Increase
          </SecondaryButton>
          <SecondaryButton
            onClick={() => {
              // TODO: Implement remove liquidity
              console.log('Remove liquidity for position:', position.id)
            }}
          >
            Remove
          </SecondaryButton>
        </div>
      </div>
    </Box>
  )
}
