'use client'

import { computePoolAddress } from '@cryptoalgebra/custom-pools-sdk'
import { useTranslation } from 'react-i18next'
import { Address } from 'viem'

import IntegralPositionCreate from '@/components/integral/positions/IntegralPositionCreate'
import Skeleton from '@/components/skeleton'
import { Paragraph, TextHeading } from '@/components/typography'
import { useCurrency } from '@/hooks/fusion/Tokens'
import { PoolState, useIntegralPool, usePool } from '@/state/integral/pools/hooks'

export default function IntegralStrategy({ fromAddress, toAddress }: { fromAddress: Address; toAddress: Address }) {
  const { t } = useTranslation()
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
        <div className='flex flex-col gap-3'>
          <Skeleton className='h-48 w-full' />
        </div>
      ) : isPoolExists && displayPool ? (
        <IntegralPositionCreate
          poolId={poolAddress}
          token0={displayPool.token0.id}
          token1={displayPool.token1.id}
          deployer={displayPool.deployer}
          className='lg:grid-cols-1'
        />
      ) : (
        <div className='flex flex-col gap-3'>
          <TextHeading>{t('Pool does not exist')}</TextHeading>
          <Paragraph className='text-sm'>{t('This pool does not exist yet. You need to create it first.')}</Paragraph>
        </div>
      )}
    </>
  )
}
