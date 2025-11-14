'use client'

import { computePoolAddress } from '@cryptoalgebra/custom-pools-sdk'
import { useMemo } from 'react'
import { Address } from 'viem'

import IntegralPoolCreate from '@/components/integral/pools/IntegralPoolCreate'
import IntegralPositionCreate from '@/components/integral/positions/IntegralPositionCreate'
import { useCurrency } from '@/hooks/fusion/Tokens'
import { cn } from '@/lib/utils'
import { PoolState, useIntegralSubgraphPool, usePool } from '@/state/integral/pools/hooks'

export default function IntegralStrategy({
  fromAddress,
  toAddress,
  isModal,
}: {
  fromAddress: Address
  toAddress: Address
  isModal: boolean
}) {
  const currencyA = useCurrency(fromAddress)
  const currencyB = useCurrency(toAddress)

  const areCurrenciesSelected = currencyA && currencyB
  const isSameToken = areCurrenciesSelected && currencyA.wrapped.equals(currencyB.wrapped)

  const poolAddress = useMemo(() => {
    if (!areCurrenciesSelected || isSameToken) return undefined

    return computePoolAddress({
      tokenA: currencyA.wrapped,
      tokenB: currencyB.wrapped,
    }) as Address
  }, [areCurrenciesSelected, isSameToken, currencyA, currencyB])

  const [poolState] = usePool(poolAddress)
  const isPoolExists = poolState === PoolState.EXISTS
  const { pool: displayPool, loading: poolLoading } = useIntegralSubgraphPool(poolAddress)

  return (
    <>
      {poolLoading ? (
        <div className={cn('grid grid-cols-1 gap-6 lg:grid-cols-3', isModal && 'lg:grid-cols-1')}>
          <div className='lg:col-span-2'>
            <div className='h-96 animate-pulse rounded-lg bg-neutral-800' />
          </div>
          <div className='lg:col-span-2'>
            <div className='h-96 animate-pulse rounded-lg bg-neutral-800' />
          </div>
        </div>
      ) : isPoolExists && displayPool ? (
        <IntegralPositionCreate
          poolId={poolAddress}
          token0={displayPool.token0.id}
          token1={displayPool.token1.id}
          deployer={displayPool.deployer}
          className='p-0 lg:p-0'
          isModal={isModal}
        />
      ) : (
        <div className='flex flex-col gap-3'>
          <IntegralPoolCreate fromAddress={fromAddress} toAddress={toAddress} />
        </div>
      )}
    </>
  )
}
