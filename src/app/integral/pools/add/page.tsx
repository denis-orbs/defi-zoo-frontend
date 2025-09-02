'use client'

import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { PoolTypeOptions } from '@/app/integral/pools/add/PoolTypeOptions'
import Box from '@/components/box'
import V1Add from '@/components/common/AddLiquidity/V1Add'
import CircleImage from '@/components/image/CircleImage'
import Input from '@/components/input'
import { TextHeading } from '@/components/typography'
import { PAIR_TYPES } from '@/constant'
import { cn } from '@/lib/utils'
import TokenModal from '@/modules/TokenModal'
import { ChevronDownIcon } from '@/svgs'

import AddAlgebraConcentredLiquidity from './AddAlgebraConcentredLiquidity'

export default function PoolsAddPage() {
  const [fromAsset, setFromAsset] = useState(null)
  const [toAsset, setToAsset] = useState(null)
  const [, setFromAddress] = useState(null)
  const [, setToAddress] = useState(null)
  const [isTokenModalOpen, setIsTokenModalOpen] = useState(false)
  const [isFirstSelected, setIsFirstSelected] = useState(false)
  const { t } = useTranslation()
  const [pairType, setPairType] = useState<string | undefined>()

  return (
    <div className='mx-auto w-full max-w-7xl p-4 lg:p-6'>
      <div className='mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
        <div>
          <TextHeading className='text-2xl font-bold lg:text-3xl'>Add Liquidity</TextHeading>
          <p className='mt-1 text-sm text-neutral-400'>Provide liquidity and earn fees from trades</p>
        </div>
      </div>
      <div className='mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2'>
        <Box className='flex flex-col gap-2 gap-3 overflow-hidden'>
          <div className='flex flex-col gap-2'>
            <TextHeading>{t('Select Pair')}</TextHeading>
            <div className='grid grid-cols-2 gap-4'>
              <Input
                classNames={{
                  input: 'cursor-pointer caret-transparent',
                }}
                type='text'
                onClick={() => {
                  setIsFirstSelected(true)
                  setIsTokenModalOpen(true)
                }}
                LeadingIcon={
                  fromAsset ? (
                    <CircleImage src={fromAsset.logoURI} alt='from token logo' width={20} height={20} />
                  ) : null
                }
                TrailingIcon={<ChevronDownIcon className={cn(false && 'rotate-180')} />}
                val={fromAsset?.symbol}
                placeholder='Select Asset'
                readOnly
              />
              <Input
                classNames={{
                  input: 'cursor-pointer caret-transparent',
                }}
                type='text'
                onClick={() => {
                  setIsFirstSelected(false)
                  setIsTokenModalOpen(true)
                }}
                LeadingIcon={
                  toAsset ? <CircleImage src={toAsset.logoURI} alt='to token logo' width={20} height={20} /> : null
                }
                TrailingIcon={<ChevronDownIcon className={cn(false && 'rotate-180')} />}
                val={toAsset?.symbol}
                placeholder='Select Asset'
                readOnly
              />
            </div>
          </div>
          <TokenModal
            popup={isTokenModalOpen}
            setPopup={setIsTokenModalOpen}
            selectedAsset={isFirstSelected ? fromAsset : toAsset}
            setSelectedAsset={item => {
              if (isFirstSelected) {
                setFromAsset(item)
              } else {
                setToAsset(item)
              }
            }}
            otherAsset={isFirstSelected ? toAsset : fromAsset}
            setOtherAsset={item => {
              if (isFirstSelected) {
                setToAsset(item)
              } else {
                setFromAsset(item)
              }
            }}
            baseAssets={null}
          />
          <div className='flex flex-col gap-3'>
            <TextHeading>Pool Type</TextHeading>
            <div
              className={cn(
                !fromAsset || !toAsset ? 'pointer-events-none opacity-50' : '',
                fromAsset && toAsset && !pairType ? 'animate-pulse rounded-lg border-2 border-blue-500/50 p-1' : '',
              )}
            >
              <PoolTypeOptions pairType={pairType} setPairType={setPairType} />
            </div>
            {(!fromAsset || !toAsset) && <p className='text-xs text-yellow-500'>{t('Select both assets first')}</p>}
            {fromAsset && toAsset && !pairType && (
              <p className='animate-pulse text-xs text-blue-400'>{t('Please select a pool type to continue')}</p>
            )}
          </div>
        </Box>
        <Box className='flex flex-col gap-2 overflow-hidden'>
          {!fromAsset || !toAsset ? (
            <div className='flex flex-col items-center justify-center gap-4 rounded-xl border border-neutral-700 bg-neutral-800/50 p-8'>
              <div className='rounded-full bg-yellow-500/20 p-3'>
                <svg className='h-6 w-6 text-yellow-500' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z'
                  />
                </svg>
              </div>
              <div className='text-center'>
                <TextHeading className='text-lg font-semibold text-neutral-200'>{t('Select Assets First')}</TextHeading>
                <p className='mt-1 text-sm text-neutral-400'>
                  {t('Please select both assets to view liquidity options')}
                </p>
              </div>
            </div>
          ) : !pairType ? (
            <div className='flex flex-col items-center justify-center gap-4 rounded-xl border border-blue-600 bg-blue-600/10 p-8'>
              <div className='rounded-full bg-blue-500/20 p-3'>
                <svg className='h-6 w-6 text-blue-500' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
                  />
                </svg>
              </div>
              <div className='text-center'>
                <TextHeading className='text-lg font-semibold text-neutral-200'>{t('Select Pool Type')}</TextHeading>
                <p className='mt-1 text-sm text-neutral-400'>
                  {t('Choose a pool type to continue with liquidity provision')}
                </p>
              </div>
            </div>
          ) : (
            <>
              {pairType === PAIR_TYPES.ALGEBRA && (
                <AddAlgebraConcentredLiquidity
                  fromAsset={fromAsset}
                  setFromAsset={setFromAsset}
                  toAsset={toAsset}
                  setToAsset={setToAsset}
                />
              )}
              {pairType === PAIR_TYPES.STABLE && (
                <V1Add
                  pairType={pairType}
                  isModal={false}
                  isAdd={false}
                  firstAsset={fromAsset}
                  setFirstAddress={setFromAddress}
                  secondAsset={toAsset}
                  setSecondAddress={setToAddress}
                />
              )}
              {pairType === PAIR_TYPES.CLASSIC && (
                <V1Add
                  pairType={pairType}
                  isModal={false}
                  isAdd={false}
                  firstAsset={fromAsset}
                  setFirstAddress={setFromAddress}
                  secondAsset={toAsset}
                  setSecondAddress={setToAddress}
                />
              )}
            </>
          )}
        </Box>
      </div>
    </div>
  )
}
