'use client'

import { computePoolAddress, INITIAL_POOL_FEE, NonfungiblePositionManager } from '@cryptoalgebra/custom-pools-sdk'
import { Loader } from 'lucide-react'
import Link from 'next/link'
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Address } from 'viem'

import Box from '@/components/box'
import { PrimaryButton } from '@/components/buttons/Button'
import { EmphasisIconButton } from '@/components/buttons/IconButton'
import CircleImage from '@/components/image/CircleImage'
import TokenInputSelect from '@/components/input/TokenInputSelect'
import { TextHeading } from '@/components/typography'
import { useCurrency } from '@/hooks/integral/useCurrency'
import { PoolState, useBasePoolMulticall, usePool } from '@/state/integral/pools/hooks'
import { useDerivedMintInfo, useMintState } from '@/state/integral/pools/mintStore'
import { Field } from '@/stateV1/fusion/actions'
import { SwitchVerticalIcon } from '@/svgs'

export default function PoolsCreatePage() {
  const [fromAsset, setFromAsset] = useState(null)
  const [toAsset, setToAsset] = useState(null)
  const [typedValue, setTypedValue] = useState('')
  const onInputFieldChange = useCallback(val => {
    setTypedValue(val)
  }, [])

  const formattedAmounts = useMemo(
    () => ({
      [Field.CURRENCY_A]: '1',
      [Field.CURRENCY_B]: typedValue,
    }),
    [typedValue],
  )

  const {
    startPriceTypedValue,
    actions: { typeStartPriceInput },
  } = useMintState()

  const currencyA = useCurrency(fromAsset?.address)
  const currencyB = useCurrency(toAsset?.address)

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

  const mintInfo = useDerivedMintInfo(
    currencyA ?? undefined,
    currencyB ?? undefined,
    poolAddress ?? undefined,
    INITIAL_POOL_FEE,
    currencyA ?? undefined,
    undefined,
  )

  const isLoading = mintInfo.poolState === PoolState.LOADING
  const isDisabled = Boolean(isLoading || !areCurrenciesSelected || isPoolExists || !startPriceTypedValue)

  const { calldata, value } = useMemo(() => {
    if (!mintInfo?.pool) {
      return {
        calldata: undefined,
        value: undefined,
      }
    }

    return NonfungiblePositionManager.createCallParameters(mintInfo.pool)
  }, [mintInfo.pool])
  const { mutateAsync: onCreateBasePool } = useBasePoolMulticall()

  useEffect(() => {
    typeStartPriceInput(formattedAmounts[Field.CURRENCY_B])
  }, [formattedAmounts, typeStartPriceInput])
  return (
    <div className='mx-auto w-full max-w-7xl p-4 lg:p-6'>
      {/* Header */}
      <div className='mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <TextHeading className='text-2xl font-bold lg:text-3xl'>Create Pool</TextHeading>
          <p className='mt-1 text-sm text-neutral-400'>Provide liquidity and earn fees from trades</p>
        </div>
      </div>
      <div className='mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2'>
        <Box className='flex flex-col gap-2 overflow-hidden'>
          <div className=' flex flex-col items-start justify-between'>
            <div className='relative flex w-full flex-col items-end gap-2'>
              <TokenInputSelect
                asset={fromAsset}
                setAsset={asset => setFromAsset(asset)}
                otherAsset={toAsset}
                amount={formattedAmounts[Field.CURRENCY_A]}
                useFormattedAmount
                setAmount={val => {
                  onInputFieldChange(val)
                }}
                autoFocus
                disabled
              />
              <EmphasisIconButton
                className='border-smart absolute left-0 right-0 top-[84px] z-10 m-auto rounded-lg active:outline-focus disabled:cursor-not-allowed lg:h-11 lg:w-11'
                imageAlt='single icon'
                Icon={SwitchVerticalIcon}
                onClick={() => {
                  setFromAsset(toAsset)
                  setToAsset(fromAsset)
                }}
              />
              <TokenInputSelect
                asset={toAsset}
                setAsset={asset => setToAsset(asset)}
                otherAsset={fromAsset}
                amount={formattedAmounts[Field.CURRENCY_B]}
                useFormattedAmount
                setAmount={val => {
                  onInputFieldChange(val)
                }}
                disabled={!toAsset}
              />
            </div>
          </div>

          {fromAsset && toAsset && (
            <div className='flex items-center justify-between gap-3 rounded-xl border border-neutral-700 p-4'>
              <div className='flex items-center gap-3'>
                <CircleImage
                  src={fromAsset.logoURI || '/images/unknown-token.png'}
                  alt={fromAsset.symbol}
                  width={24}
                  height={24}
                />
                <CircleImage
                  src={toAsset.logoURI || '/images/unknown-token.png'}
                  alt={toAsset.symbol}
                  width={24}
                  height={24}
                  className='-ml-4'
                />
                <TextHeading className='text-2xl font-bold'>
                  {fromAsset.symbol} / {toAsset.symbol}
                </TextHeading>
              </div>
              <div className='mt-1 flex items-center gap-2'>
                1 {fromAsset.symbol} = {startPriceTypedValue || '0.0'} {toAsset.symbol}
              </div>
            </div>
          )}
          <PrimaryButton
            className='w-full'
            disabled={isDisabled}
            onClick={() => {
              onCreateBasePool({
                calldata,
                value,
              })
            }}
          >
            {isLoading ? (
              <Loader />
            ) : isSameToken ? (
              'Select another pair'
            ) : !areCurrenciesSelected ? (
              'Select currencies'
            ) : isPoolExists ? (
              'Pool already exists'
            ) : !startPriceTypedValue ? (
              'Enter initial price'
            ) : (
              'Create Pool'
            )}
          </PrimaryButton>
          {isPoolExists && poolAddress && <Link href={`/integral/pool/${poolAddress}`}>View Pool</Link>}
        </Box>
      </div>
    </div>
  )
}
