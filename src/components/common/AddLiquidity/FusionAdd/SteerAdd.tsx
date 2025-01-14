'use client'

import { useTranslations } from 'next-intl'
import React, { useCallback, useMemo } from 'react'
import { zeroAddress } from 'viem'
import { useChainId } from 'wagmi'

import { PrimaryButton, SecondaryButton } from '@/components/buttons/Button'
import ConnectButton from '@/components/buttons/ConnectButton'
import { Paragraph, TextHeading } from '@/components/typography'
import { useCurrency } from '@/hooks/fusion/Tokens'
import { useCurrencyBalance } from '@/hooks/fusion/useCurrencyBalances'
import { useSteerAdd, useSteerAddAndStake } from '@/hooks/fusion/useSteer'
import useWallet from '@/hooks/useWallet'
import { warnToast } from '@/lib/notify'
import { JSBI, NATIVE_WRAPPED } from '@/lib/sdk'
import { cn, formatAmount, unwrappedSymbol } from '@/lib/utils'
import PoolTitle from '@/modules/PoolTitle'
import { Field } from '@/stateV1/fusion/actions'
import { useV3DerivedMintInfo } from '@/stateV1/fusion/hooks'

import { EnterAmounts } from './containers/EnterAmounts'

const feeAmount = 3000

export default function SteerAdd({ strategy, isModal, isAdd }) {
  console.log('strategy', strategy)
  console.log('WE ARE IN THE STEER MODAL WITH THIS', strategy)

  const baseCurrency = useCurrency(strategy.token0.address)
  const quoteCurrency = useCurrency(strategy.token1.address)
  const { account } = useWallet()
  const chainId = useChainId()
  const mintInfo = useV3DerivedMintInfo(baseCurrency, quoteCurrency, feeAmount, baseCurrency, undefined)
  const { errorMessage } = mintInfo
  const amountA = mintInfo.parsedAmounts[Field.CURRENCY_A]
  const amountB = mintInfo.parsedAmounts[Field.CURRENCY_B]
  const wbnbBalance = useCurrencyBalance(NATIVE_WRAPPED[chainId])
  const { onSteerAdd, pending } = useSteerAdd()
  const { onSteerAddAndStake, pendingStake } = useSteerAddAndStake()
  const t = useTranslations()

  const amountToWrap = useMemo(() => {
    if (!baseCurrency || !quoteCurrency || !amountA || !amountB) return
    if (
      baseCurrency.isNative ||
      baseCurrency.wrapped.address.toLowerCase() === NATIVE_WRAPPED[chainId].address.toLowerCase()
    ) {
      if (wbnbBalance && JSBI.greaterThan(amountA.numerator, wbnbBalance.numerator)) {
        return JSBI.subtract(amountA.numerator, wbnbBalance.numerator)
      }
    } else if (
      quoteCurrency.isNative ||
      quoteCurrency.wrapped.address.toLowerCase() === NATIVE_WRAPPED[chainId].address.toLowerCase()
    ) {
      if (wbnbBalance && JSBI.greaterThan(amountB.numerator, wbnbBalance.numerator)) {
        return JSBI.subtract(amountB.numerator, wbnbBalance.numerator)
      }
    }
  }, [amountA, amountB, baseCurrency, quoteCurrency, wbnbBalance, chainId])

  const onAddLiquidity = useCallback(() => {
    if (errorMessage) {
      warnToast(errorMessage)
      return
    }

    onSteerAdd(amountA, amountB, amountToWrap, strategy)
  }, [errorMessage, strategy, amountToWrap, amountA, amountB, onSteerAdd])

  const onAddLiquidityAndStake = useCallback(() => {
    if (errorMessage) {
      warnToast(errorMessage)
      return
    }
    onSteerAddAndStake(amountA, amountB, amountToWrap, strategy)
  }, [errorMessage, amountToWrap, onSteerAddAndStake, amountA, amountB, strategy])

  return (
    <>
      <div className={cn('inline-flex w-full flex-col gap-5', isModal && 'p-3 lg:px-6')}>
        <div className='flex flex-col gap-5'>
          {isAdd && strategy && <PoolTitle strategy={strategy} />}
          <div className='flex flex-col'>
            <EnterAmounts currencyA={baseCurrency} currencyB={quoteCurrency} mintInfo={mintInfo} />
            <div className='mt-5 flex flex-col gap-4'>
              <TextHeading className='text-lg'>{t('Reserve Info')}</TextHeading>
              <div className='flex flex-col gap-3'>
                <div className='flex items-center justify-between'>
                  <Paragraph className='font-medium'>
                    {unwrappedSymbol(strategy.token0)} {t('Amount')}
                  </Paragraph>
                  <Paragraph>{formatAmount(strategy.token0.reserve)}</Paragraph>
                </div>
                <div className='flex items-center justify-between'>
                  <Paragraph className='font-medium'>
                    {unwrappedSymbol(strategy.token1)} {t('Amount')}
                  </Paragraph>
                  <Paragraph>{formatAmount(strategy.token1.reserve)}</Paragraph>
                </div>
              </div>
            </div>
            <div className='mt-4 flex flex-col gap-4 border-t border-neutral-700 pt-4'>
              <TextHeading className='text-lg'>{t('My Info')}</TextHeading>
              <div className='flex flex-col gap-3'>
                <div className='flex items-center justify-between'>
                  <Paragraph className='font-medium'>{t('Pooled Liquidity')}</Paragraph>
                  <Paragraph>{formatAmount(strategy.account.totalLp)} LP</Paragraph>
                </div>
                <div className='flex items-center justify-between'>
                  <Paragraph className='font-medium'>{t('Staked Liquidity')}</Paragraph>
                  <Paragraph>{formatAmount(strategy.account.gaugeBalance)} LP</Paragraph>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div
        className={cn('mt-auto flex w-full flex-col items-center gap-4 pt-5 lg:flex-row', isModal && 'px-3 lg:px-6')}
      >
        {account ? (
          <>
            <SecondaryButton
              disabled={pending}
              onClick={() => {
                onAddLiquidity()
              }}
              className='w-full'
            >
              {t('Add Liquidity')}
            </SecondaryButton>
            {strategy && strategy.gauge.address !== zeroAddress && (
              <PrimaryButton
                disabled={pendingStake}
                onClick={() => {
                  onAddLiquidityAndStake()
                }}
                className='w-full'
              >
                {t('Add Liquidity & Stake')}
              </PrimaryButton>
            )}
          </>
        ) : (
          <ConnectButton className='w-full' />
        )}
      </div>
    </>
  )
}
