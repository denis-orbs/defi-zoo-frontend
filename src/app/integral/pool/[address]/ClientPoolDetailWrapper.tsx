'use client'

import Link from 'next/link'
import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Address } from 'viem'
import { useAccount } from 'wagmi'

import Box from '@/components/box'
import { PrimaryButton } from '@/components/buttons/Button'
import ConnectButton from '@/components/buttons/ConnectButton'
import CircleImage from '@/components/image/CircleImage'
import IntegralPositionCard from '@/components/integral/positions/IntegralPositionCard'
import IntegralPositionCreate from '@/components/integral/positions/IntegralPositionCreate'
import IntegralPositionsList from '@/components/integral/positions/IntegralPositionsList'
import Selection from '@/components/selection'
import { TextHeading } from '@/components/typography'
import { useNativePriceQuery, usePoolFeeDataQuery } from '@/graphql/generated/graphql'
import { formatAmount } from '@/lib/utils'
import { useClients } from '@/state/integral/graphql/useClients'
import { useIntegralPool } from '@/state/integral/pools/hooks'
import { useFormattedIntegralPositions, useIntegralPositionsByPool } from '@/state/integral/positions/hooks'
import { IntegralPool } from '@/state/integral/types'

interface ClientPoolDetailWrapperProps {
  poolId: Address
  initialPool: IntegralPool | null
}

export default function ClientPoolDetailWrapper({ poolId, initialPool }: ClientPoolDetailWrapperProps) {
  const { isConnected } = useAccount()
  const [selectedPositionId, setSelectedPositionId] = useState<string | null>(null)
  const [showCreatePosition, setShowCreatePosition] = useState<boolean>(true)
  const { t } = useTranslation()
  // Fetch pool data
  const { pool, loading: poolLoading } = useIntegralPool(poolId)
  const displayPool = pool || initialPool

  const { infoClient } = useClients()
  const { data: bundles } = useNativePriceQuery({ client: infoClient })
  const nativePrice = bundles?.bundles[0].maticPriceUSD
  const { data: poolFeeData } = usePoolFeeDataQuery({
    variables: {
      poolId: poolId?.toLowerCase() as Address,
    },
    client: infoClient,
  })

  // Fetch user positions for this pool
  const { positions: userPositions, loading: positionsLoading } = useIntegralPositionsByPool(poolId)

  // Format positions with calculated values
  const formattedPositions = useFormattedIntegralPositions(
    displayPool || undefined,
    userPositions,
    poolId,
    nativePrice,
    poolFeeData?.poolDayDatas,
  )

  // Get selected position
  const selectedPosition =
    formattedPositions.find(p => p.id === selectedPositionId) ||
    (formattedPositions.length > 0 ? formattedPositions.filter(p => p.liquidityUSD > 0)[0] : null)

  // View selection options
  const viewSelections = React.useMemo(
    () => [
      {
        label: t('Create Position'),
        active: showCreatePosition,
        onClickHandler: () => setShowCreatePosition(true),
      },
      {
        label: t('My Positions'),
        active: !showCreatePosition,
        onClickHandler: () => setShowCreatePosition(false),
      },
    ],
    [showCreatePosition, t],
  )

  if (!displayPool && !poolLoading) {
    return (
      <div className='mx-auto w-full max-w-7xl p-4 lg:p-6'>
        <div className='flex h-96 items-center justify-center'>
          <div className='text-center'>
            <h2 className='text-2xl font-bold'>Pool Not Found</h2>
            <p className='mt-2 text-neutral-400'>Unable to load pool data</p>
            <Link href='/integral/pools'>
              <PrimaryButton className='mt-4'>Back to Pools</PrimaryButton>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className='mx-auto w-full max-w-7xl p-4 lg:p-6'>
      {/* Header */}
      <div className='mb-6'>
        {displayPool && (
          <div className='flex items-center gap-4'>
            <div className='flex'>
              <CircleImage
                src={displayPool.token0.logoURI || '/images/unknown-token.png'}
                alt={displayPool.token0.symbol}
                width={40}
                height={40}
              />
              <CircleImage
                src={displayPool.token1.logoURI || '/images/unknown-token.png'}
                alt={displayPool.token1.symbol}
                width={40}
                height={40}
                className='-ml-2'
              />
            </div>
            <div>
              <TextHeading className='text-2xl font-bold'>
                {displayPool.token0.symbol} / {displayPool.token1.symbol}
              </TextHeading>
              <div className='mt-1 flex items-center gap-2'>
                <span className='rounded bg-neutral-800 px-2 py-1 text-xs'>{Number(displayPool.fee) / 10000}% Fee</span>
                <span className='text-xs text-neutral-400'>
                  {poolId.slice(0, 6)}...{poolId.slice(-4)}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Pool Stats */}
      {displayPool && (
        <div className='mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4'>
          <Box className='p-4'>
            <p className='text-sm text-neutral-400'>TVL</p>
            <p className='text-xl font-bold'>${formatAmount(parseFloat(displayPool.totalValueLockedUSD), true, 2)}</p>
          </Box>
          <Box className='p-4'>
            <p className='text-sm text-neutral-400'>Volume 24H</p>
            <p className='text-xl font-bold'>${formatAmount(parseFloat(displayPool.volumeUSD), true, 2)}</p>
          </Box>
          <Box className='p-4'>
            <p className='text-sm text-neutral-400'>Fees 24H</p>
            <p className='text-xl font-bold'>${formatAmount(parseFloat(displayPool.feesUSD), true, 2)}</p>
          </Box>
          <Box className='p-4'>
            <p className='text-sm text-neutral-400'>Current Price</p>
            <p className='text-xl font-bold'>{formatAmount(parseFloat(displayPool.token0Price), false, 6)}</p>
            <p className='text-xs text-neutral-400'>
              {displayPool.token1.symbol} per {displayPool.token0.symbol}
            </p>
          </Box>
          <Selection className='w-[360px]' data={viewSelections} isFull />
        </div>
      )}

      {showCreatePosition && displayPool && (
        <IntegralPositionCreate
          poolId={poolId}
          token0={displayPool.token0.id}
          token1={displayPool.token1.id}
          deployer={displayPool.deployer}
        />
      )}
      {/* Main Content Grid */}
      {!showCreatePosition && (
        <div className='grid grid-cols-1 gap-6 lg:grid-cols-3'>
          {/* Left Column: Positions List */}
          <div className='lg:col-span-2'>
            <Box className='p-4'>
              {!isConnected ? (
                <div className='flex h-48 items-center justify-center'>
                  <p className='text-center text-neutral-400'>
                    Connect wallet to view positions
                    <ConnectButton className='mt-5 w-full' />
                  </p>
                </div>
              ) : (
                <IntegralPositionsList
                  positions={formattedPositions}
                  selectedPositionId={selectedPositionId}
                  onPositionSelect={setSelectedPositionId}
                  loading={positionsLoading}
                />
              )}
            </Box>
          </div>

          {/* Right Column: Selected Position Card */}
          <div>
            {isConnected && <IntegralPositionCard position={selectedPosition || null} loading={positionsLoading} />}
          </div>
        </div>
      )}
    </div>
  )
}
