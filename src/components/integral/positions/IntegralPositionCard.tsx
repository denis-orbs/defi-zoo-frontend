'use client'

import { tickToPrice } from '@cryptoalgebra/custom-pools-sdk'
import React from 'react'
import { useTranslation } from 'react-i18next'
import { useChainId } from 'wagmi'

import PositionRangeChart from '@/components/addLiquidity/PositionRangeChart'
import Box from '@/components/box'
import { PrimaryButton } from '@/components/buttons/Button'
import IconGroup from '@/components/icongroup'
import IntegralRemoveLiquidityModal from '@/components/integral/positions/IntegralRemoveLiquidityModal'
import { Paragraph, TextHeading, TextSubHeading } from '@/components/typography'
import { cn, formatAmount } from '@/lib/utils'
import { useCollectIntegralFees } from '@/state/integral/positions/hooks'
import { FormattedIntegralPosition } from '@/state/integral/types'

import IntegralIncreaseLiquidityModal from './IntegralIncreaseLiquidityModal'
import IntegralPositionNFT from './IntegralPositionNFT'

interface IntegralPositionCardProps {
  position: FormattedIntegralPosition | null
  loading?: boolean
  isSingleCard?: boolean
}

export default function IntegralPositionCard({ position, loading, isSingleCard }: IntegralPositionCardProps) {
  const chainId = useChainId()
  const { mutate: collectIntegralFees, isPending } = useCollectIntegralFees()
  const pool = position?.integralPool
  const { t } = useTranslation()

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

  const feesUSD =
    position.fees && position.fees.feesUSD && position.fees.feesUSD.length > 0
      ? position.fees.feesUSD[0] + position.fees.feesUSD[1]
      : 0

  const isFullRange =
    position.uncheckedPosition?.tickLower === -887220 && position.uncheckedPosition?.tickUpper === 887220

  return (
    <>
      {!isSingleCard ? (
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
                collectIntegralFees({
                  poolId: position.subgraphPool.id,
                  tokenId: Number(position.id),
                  recipient: position.owner,
                  chainId,
                  amount0: position.fees?.feesRaw[0].toExact(),
                  amount1: position.fees?.feesRaw[1].toExact(),
                  amountUSD: feesUSD.toString(),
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
          {position.uncheckedPosition && pool && (
            <PositionRangeChart pool={pool} position={position.uncheckedPosition} />
          )}

          {/* Price Range */}
          <div className='mb-6'>
            <p className='mb-3 text-sm font-medium text-neutral-400'>Price Range</p>
            <div className='rounded-lg bg-neutral-900/50 p-3'>
              <div className='mb-2 flex justify-between text-sm'>
                <span>Current Price</span>
                <span className='text-primary-600'>
                  {formatAmount(parseFloat(position.subgraphPool.token0Price), false, 6)}
                </span>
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
            <IntegralIncreaseLiquidityModal position={{ ...position, id: Number(position.id) }} />
            <IntegralRemoveLiquidityModal position={position} />
          </div>
        </Box>
      ) : (
        <Box className='gap-4 overflow-hidden'>
          <div className='flex items-start justify-between'>
            <div className='flex items-center gap-3'>
              <IconGroup
                className='-space-x-2'
                classNames={{ image: 'w-8 h-8 outline-2' }}
                logo1={position.pool.token0.logoURI}
                logo2={position.pool.token1.logoURI}
              />
              <div className='flex flex-col'>
                <TextHeading>
                  {position.pool.token0.symbol}/{position.pool.token1.symbol}
                </TextHeading>
                <Paragraph className='text-xs'>
                  #{position.id} / {position.pool.fee / 10000}% {t('Fee')}
                </Paragraph>
              </div>
            </div>
            <span
              className={cn(
                'rounded-full px-2 py-1 text-xs font-medium',
                position.inRange ? 'bg-green-900/50 text-green-400' : 'bg-red-900/50 text-red-400',
              )}
            >
              {position.inRange ? 'In Range' : 'Out of Range'}
            </span>
          </div>
          <div className='flex flex-col gap-3'>
            <div className='flex items-center justify-between'>
              <Paragraph className='text-sm'>{t('Deposit Value in USD')}</Paragraph>
              <TextHeading>${formatAmount(position.liquidityUSD, true)}</TextHeading>
            </div>
            <div className='flex items-center justify-between'>
              <Paragraph className='text-sm'>
                {position.pool.token0.symbol} {t('Deposit')}
              </Paragraph>
              <div className='flex gap-1'>
                <TextHeading>{`${formatAmount(token0Amount, true)}`}</TextHeading>
              </div>
            </div>
            <div className='flex items-center justify-between'>
              <Paragraph className='text-sm'>
                {position.pool.token1.symbol} {t('Deposit')}
              </Paragraph>
              <div className='flex gap-1'>
                <TextHeading>{`${formatAmount(token1Amount, true)}`}</TextHeading>
              </div>
            </div>
            <div className='flex items-center justify-between'>
              <Paragraph className='text-sm'>{t('Claimable Fees')}</Paragraph>
              <div className='flex items-center gap-1'>
                <TextHeading>${formatAmount(feesUSD)}</TextHeading>
              </div>
            </div>
            <Paragraph className='text-sm'>{t('Price Range')}</Paragraph>
            <div className='grid grid-cols-2 gap-4'>
              <div className='flex flex-col items-center gap-1.5 rounded-xl border border-neutral-700 px-3 py-2'>
                <TextSubHeading className='text-xs'>{t('Min Price')}</TextSubHeading>
                <TextHeading>
                  {isFullRange
                    ? '0'
                    : formatAmount(
                        tickToPrice(
                          position.uncheckedPosition.pool.token0,
                          position.uncheckedPosition.pool.token1,
                          position.uncheckedPosition.tickLower,
                        ).toSignificant(),
                      )}
                </TextHeading>
                <Paragraph className='text-[10px]'>
                  {t('[symbolA] per [symbolB]', {
                    symbolA: position.pool.token1.symbol,
                    symbolB: position.pool.token0.symbol,
                  })}
                </Paragraph>
              </div>
              <div className='flex flex-col items-center gap-1.5 rounded-xl border border-neutral-700 px-3 py-2'>
                <TextSubHeading className='text-xs'>{t('Max Price')}</TextSubHeading>
                <TextHeading>
                  {isFullRange
                    ? '∞'
                    : formatAmount(
                        tickToPrice(
                          position.uncheckedPosition.pool.token0,
                          position.uncheckedPosition.pool.token1,
                          position.uncheckedPosition.tickUpper,
                        ).toSignificant(),
                      )}
                </TextHeading>
                <Paragraph className='text-[10px]'>
                  {t('[symbolA] per [symbolB]', {
                    symbolA: position.pool.token1.symbol,
                    symbolB: position.pool.token0.symbol,
                  })}
                </Paragraph>
              </div>
            </div>
            <div className='grid grid-cols-3 gap-3'>
              <PrimaryButton
                className='w-full'
                disabled={feesUSD === 0 || isPending}
                onClick={() => {
                  collectIntegralFees({
                    poolId: position.subgraphPool.id,
                    tokenId: Number(position.id),
                    recipient: position.owner,
                    chainId,
                    amount0: position.fees?.feesRaw[0].toExact(),
                    amount1: position.fees?.feesRaw[1].toExact(),
                    amountUSD: feesUSD.toString(),
                  })
                }}
              >
                Collect Fees
              </PrimaryButton>
              <IntegralIncreaseLiquidityModal position={{ ...position, id: Number(position.id) }} />
              <IntegralRemoveLiquidityModal position={position} />
            </div>
          </div>
        </Box>
      )}
    </>
  )
}
