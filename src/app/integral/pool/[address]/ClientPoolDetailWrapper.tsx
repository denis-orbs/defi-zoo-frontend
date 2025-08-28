'use client'

import { ArrowLeft, Plus, RefreshCw } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import React, { useEffect, useRef, useState } from 'react'
import { Address } from 'viem'
import { useAccount, useChainId } from 'wagmi'

import Box from '@/components/box'
import { PrimaryButton, SecondaryButton } from '@/components/buttons/Button'
import CircleImage from '@/components/image/CircleImage'
import IntegralPositionCard from '@/components/integral/positions/IntegralPositionCard'
import IntegralPositionCreate from '@/components/integral/positions/IntegralPositionCreate'
import IntegralPositionsList from '@/components/integral/positions/IntegralPositionsList'
import { TextHeading } from '@/components/typography'
import { useNativePriceQuery, usePoolFeeDataQuery } from '@/graphql/generated/graphql'
import { formatAmount } from '@/lib/utils'
import { useClients } from '@/state/integral/graphql/useClients'
import { useIntegralPool } from '@/state/integral/pools/hooks'
import { useFormattedIntegralPositions, useIntegralPositionsByPool } from '@/state/integral/positions/hooks'
import { getPositionFees } from '@/state/integral/positions/queries'
import { IntegralPool } from '@/state/integral/types'

interface ClientPoolDetailWrapperProps {
  poolId: Address
  initialPool: IntegralPool | null
}

export default function ClientPoolDetailWrapper({ poolId, initialPool }: ClientPoolDetailWrapperProps) {
  const router = useRouter()
  const { isConnected } = useAccount()
  const chainId = useChainId()
  const [selectedPositionId, setSelectedPositionId] = useState<string | null>(null)
  const [showCreatePosition, setShowCreatePosition] = useState<boolean>(false)
  const [positionsFees, setPositionsFees] = useState<any>()

  // Fetch pool data
  const { pool, loading: poolLoading, refetch: refetchPool } = useIntegralPool(poolId)
  const displayPool = pool || initialPool

  const { infoClient } = useClients()
  const { data: bundles } = useNativePriceQuery({ client: infoClient })
  const nativePrice = bundles?.bundles[0].maticPriceUSD
  const { data: poolFeeData } = usePoolFeeDataQuery({
    variables: {
      poolId,
    },
    client: infoClient,
  })

  // Fetch user positions for this pool
  const {
    positions: userPositions,
    loading: positionsLoading,
    refetch: refetchPositions,
  } = useIntegralPositionsByPool(poolId)

  // Format positions with calculated values
  const formattedPositions = useFormattedIntegralPositions(
    displayPool || undefined,
    userPositions,
    poolId,
    nativePrice,
    poolFeeData?.poolDayDatas,
  )

  const lastPositionsData = useRef<string>('')

  // Get selected position
  const selectedPosition = formattedPositions.find(p => p.id === selectedPositionId) || formattedPositions[0]

  // Handle refresh
  const handleRefresh = async () => {
    await Promise.all([refetchPool(), refetchPositions()])
  }

  useEffect(() => {
    async function getPositionsFees() {
      const fees = await Promise.all(
        formattedPositions.map(({ pool: integralPool, uncheckedPosition, owner, id }) =>
          getPositionFees(integralPool, uncheckedPosition?.pool, owner, Number(id), chainId, nativePrice),
        ),
      )
      setPositionsFees(fees)
    }

    const currentPositionsKey = formattedPositions
      ? JSON.stringify({
          positions: formattedPositions.map(p => ({ id: p.id, owner: p.owner })),
          chainId,
        })
      : ''

    if (formattedPositions && formattedPositions.length > 0 && currentPositionsKey !== lastPositionsData.current) {
      lastPositionsData.current = currentPositionsKey
      getPositionsFees()
    }
  }, [formattedPositions, chainId, nativePrice])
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
        <div className='mb-4 flex items-center gap-4'>
          <SecondaryButton
            onClick={() => {
              if (showCreatePosition) {
                setShowCreatePosition(false)
              } else {
                router.push('/integral/pools')
              }
            }}
            className='gap-2'
          >
            <ArrowLeft size={20} />
            Back
          </SecondaryButton>

          <SecondaryButton onClick={handleRefresh} className='gap-2'>
            <RefreshCw size={16} />
            Refresh
          </SecondaryButton>
        </div>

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
              <div className='mb-4 flex items-center justify-between'>
                <h2 className='text-lg font-medium'>Positions</h2>
                <PrimaryButton className='gap-2' onClick={() => setShowCreatePosition(true)}>
                  <Plus size={16} />
                  Create Position
                </PrimaryButton>
              </div>

              {!isConnected ? (
                <div className='flex h-48 items-center justify-center'>
                  <p className='text-neutral-400'>Connect wallet to view positions</p>
                </div>
              ) : (
                <IntegralPositionsList
                  positions={formattedPositions}
                  selectedPositionId={selectedPositionId}
                  onPositionSelect={setSelectedPositionId}
                  loading={positionsLoading}
                  positionsFees={positionsFees}
                />
              )}
            </Box>
          </div>

          {/* Right Column: Selected Position Card */}
          <div>
            {isConnected && (
              <IntegralPositionCard
                position={selectedPosition || null}
                loading={positionsLoading}
                positionsFees={positionsFees}
              />
            )}
          </div>
        </div>
      )}
    </div>
  )
}
