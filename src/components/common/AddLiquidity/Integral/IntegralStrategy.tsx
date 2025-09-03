'use client'

import { computePoolAddress } from '@cryptoalgebra/custom-pools-sdk'
import { Address } from 'viem'

import IntegralPoolCreate from '@/components/integral/pools/IntegralPoolCreate'
import IntegralPositionCreate from '@/components/integral/positions/IntegralPositionCreate'
import { useCurrency } from '@/hooks/fusion/Tokens'
import { PoolState, useIntegralPool, usePool } from '@/state/integral/pools/hooks'

export default function IntegralStrategy({ fromAddress, toAddress }: { fromAddress: Address; toAddress: Address }) {
  const currencyA = useCurrency(fromAddress)
  const currencyB = useCurrency(toAddress)

  const areCurrenciesSelected = currencyA && currencyB
  const isSameToken = areCurrenciesSelected && currencyA.wrapped.equals(currencyB.wrapped)

  const poolAddress =
    areCurrenciesSelected && !isSameToken
      ? (computePoolAddress({
          tokenA: currencyA.wrapped,
          tokenB: currencyB.wrapped,
        }) as Address)
      : undefined
  const [poolState] = usePool(poolAddress)
  const isPoolExists = poolState === PoolState.EXISTS
  const { pool: displayPool, loading: poolLoading } = useIntegralPool(poolAddress)

  return (
    <>
      {poolLoading ? (
        <div className='grid grid-cols-1 gap-6 lg:grid-cols-3'>
          <div className='lg:col-span-2'>
            <div className='h-96 animate-pulse rounded-lg bg-neutral-800' />
          </div>
          <div className='space-y-4'>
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
        />
      ) : (
        <div className='flex flex-col gap-3'>
          <IntegralPoolCreate fromAddress={fromAddress} toAddress={toAddress} />
        </div>
      )}
    </>
  )
}
