'use client'

import { tickToPrice } from '@cryptoalgebra/custom-pools-sdk'
import React, { useState } from 'react'
import { useChainId } from 'wagmi'

import PositionRangeChart from '@/components/addLiquidity/PositionRangeChart'
import Box from '@/components/box'
import { PrimaryButton, SecondaryButton } from '@/components/buttons/Button'
import IntegralRemoveLiquidityModal from '@/components/integral/positions/IntegralRemoveLiquidityModal'
import { TextHeading } from '@/components/typography'
import { cn, formatAmount } from '@/lib/utils'
import { useCollectIntegralFees } from '@/state/integral/positions/hooks'
import { FormattedIntegralPosition } from '@/state/integral/types'

import IntegralPositionNFT from './IntegralPositionNFT'

interface IntegralPositionCardProps {
  position: FormattedIntegralPosition | null
  loading?: boolean
  positionsFees?: any
}

export default function IntegralPositionCard({ position, loading, positionsFees }: IntegralPositionCardProps) {
  const [openModal, setOpenModal] = useState(false)
  const chainId = useChainId()
  const { mutate: collectIntegralFees, isPending } = useCollectIntegralFees()
  const pool = position?.integralPool

  if (loading || !position || !pool) {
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
  const token0Amount = position.uncheckedPosition?.amount0.toExact()
  const token1Amount = position.uncheckedPosition?.amount1.toExact()

  const findPositionFee = positionsFees?.find((fee: any) => fee.tokenId === Number(position.id)) || { feesUSD: [0, 0] }
  const feesUSD = findPositionFee.feesUSD[0] + findPositionFee.feesUSD[1]

  const isFullRange =
    position.uncheckedPosition?.tickLower === -887220 && position.uncheckedPosition?.tickUpper === 887220

  return (
    <Box className='overflow-hidden'>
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
      <div className='mb-6 rounded-lg bg-neutral-900/50'>
        <div className='mb-2 flex items-center justify-between'>
          <p className='text-sm text-neutral-400'>Uncollected Fees</p>
          <p className='font-medium'>${formatAmount(feesUSD, false, 2)}</p>
        </div>
        <PrimaryButton
          className='w-full'
          disabled={feesUSD === 0 || isPending}
          onClick={() => {
            console.log('Collect fees for position:', position.id)
            collectIntegralFees({
              poolId: position.pool.id,
              tokenId: Number(position.id),
              recipient: position.owner,
              chainId,
              amount: findPositionFee.feesRaw[0] + findPositionFee.feesRaw[1],
              amount0: findPositionFee.feesRaw[0],
              amount1: findPositionFee.feesRaw[1],
              amountUSD: feesUSD,
            })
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
            <span>{formatAmount(parseFloat(token0Amount), false, 4)}</span>
          </div>
          <div className='flex justify-between'>
            <span>{position.pool.token1.symbol}</span>
            <span>{formatAmount(parseFloat(token1Amount), false, 4)}</span>
          </div>
        </div>
      </div>
      {position.uncheckedPosition && pool && <PositionRangeChart pool={pool} position={position.uncheckedPosition} />}

      {/* Price Range */}
      <div className='mb-6'>
        <p className='mb-3 text-sm font-medium text-neutral-400'>Price Range</p>
        <div className='rounded-lg bg-neutral-900/50 p-3'>
          <div className='mb-2 flex justify-between text-sm'>
            <span>Current Price</span>
            <span className='text-primary-600'>{formatAmount(parseFloat(position.pool.token0Price), false, 6)}</span>
          </div>
          <div className='mb-2 flex justify-between text-sm'>
            <span>Min Price</span>
            <span>
              {isFullRange
                ? '0'
                : formatAmount(
                    tickToPrice(
                      position.uncheckedPosition.pool.token0,
                      position.uncheckedPosition.pool.token1,
                      position.uncheckedPosition.tickLower,
                    ).toSignificant(),
                  )}
            </span>
          </div>
          <div className='flex justify-between text-sm'>
            <span>Max Price</span>
            <span>
              {isFullRange
                ? '∞'
                : formatAmount(
                    tickToPrice(
                      position.uncheckedPosition.pool.token0,
                      position.uncheckedPosition.pool.token1,
                      position.uncheckedPosition.tickUpper,
                    ).toSignificant(),
                  )}
            </span>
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
            console.log('Remove liquidity for position:', position.id)
            setOpenModal(true)
          }}
        >
          Remove
        </SecondaryButton>
        <IntegralRemoveLiquidityModal isOpen={openModal} onClose={() => setOpenModal(false)} position={position} />
      </div>
    </Box>
  )
}
