'use client'

import BigNumber from 'bignumber.js'
import { useTranslations } from 'next-intl'
import React, { useCallback, useMemo, useState } from 'react'
import { useAccount, useChainId } from 'wagmi'

import { PrimaryButton, SecondaryButton } from '@/components/buttons/Button'
import ConnectButton from '@/components/buttons/ConnectButton'
import BalanceInput from '@/components/input/BalanceInput'
import { Paragraph, TextHeading } from '@/components/typography'
import { NATIVE_CURRENCY } from '@/config'
import { PAIR_TYPES } from '@/constant'
import { NATIVE_WRAPPED } from '@/lib/sdk'
import { cn, formatAmount, isInvalidAmount, unwrappedSymbol, wrappedAddress } from '@/lib/utils'
import PoolTitle from '@/modules/PoolTitle'
import { usePairs } from '@/state/pairs'
import { useV1Add, useV1AddAndStake } from '@/state/v1/hooks'
import { useSettings } from '@/stateV1/settings/hooks'

export default function V1Add({
  pairType,
  isModal,
  isAdd,
  firstAsset,
  setFirstAddress,
  secondAsset,
  setSecondAddress,
}) {
  const [firstAmount, setFirstAmount] = useState('')
  const [secondAmount, setSecondAmount] = useState('')
  const { address: account } = useAccount()
  const chainId = useChainId()
  const { slippage, deadline } = useSettings()
  const { mutate: addLiquidity, isLoading: addLoading } = useV1Add()
  const { mutate: addAndStake, isLoading: stakeLoading } = useV1AddAndStake()
  const { data: pairs } = usePairs()
  const t = useTranslations()

  const pair = useMemo(
    () =>
      (pairs ?? []).find(
        ele =>
          [ele.token0.address.toLowerCase(), ele.token1.address.toLowerCase()].includes(
            wrappedAddress(firstAsset)?.toLowerCase(),
          ) &&
          [ele.token0.address.toLowerCase(), ele.token1.address.toLowerCase()].includes(
            wrappedAddress(secondAsset)?.toLowerCase(),
          ) &&
          pairType === ele.type,
      ),
    [pairs, firstAsset, secondAsset, pairType],
  )

  const isFromNative = useMemo(
    () =>
      [NATIVE_CURRENCY[chainId].symbol, NATIVE_WRAPPED[chainId].address.toLowerCase()].includes(firstAsset?.address),
    [chainId, firstAsset],
  )

  const isToNative = useMemo(
    () =>
      [NATIVE_CURRENCY[chainId].symbol, NATIVE_WRAPPED[chainId].address.toLowerCase()].includes(secondAsset?.address),
    [chainId, secondAsset],
  )

  const strategy = useMemo(() => {
    if (!pair) return undefined
    // For subpools, find the first non-Fusion, non-Gamma pool
    return pair.subpools?.find(pool => !pool.isFusion && !pool.isGamma)
  }, [pair])

  const onFirstChange = useCallback(
    val => {
      setFirstAmount(val)
      if (strategy) {
        const isReverse = wrappedAddress(secondAsset) === strategy.token0.address
        const token0Reserve = new BigNumber(isReverse ? strategy.token1.reserve : strategy.token0.reserve)
        const token1Reserve = new BigNumber(isReverse ? strategy.token0.reserve : strategy.token1.reserve)
        setSecondAmount(
          val
            ? token1Reserve
                .times(val)
                .div(token0Reserve)
                .dp(secondAsset?.decimals || 0)
                .toString(10)
            : '',
        )
      }
    },
    [strategy, secondAsset],
  )

  const onSecondChange = useCallback(
    val => {
      setSecondAmount(val)
      if (strategy) {
        const isReverse = wrappedAddress(firstAsset) === strategy.token1.address
        const token0Reserve = new BigNumber(isReverse ? strategy.token1.reserve : strategy.token0.reserve)
        const token1Reserve = new BigNumber(isReverse ? strategy.token0.reserve : strategy.token1.reserve)
        setFirstAmount(
          val
            ? token0Reserve
                .times(val)
                .div(token1Reserve)
                .dp(firstAsset?.decimals || 0)
                .toString(10)
            : '',
        )
      }
    },
    [strategy, firstAsset],
  )

  const errorMsg = useMemo(() => {
    if (isInvalidAmount(firstAmount) || isInvalidAmount(secondAmount)) {
      return 'Invalid Amount'
    }
    if (firstAsset?.balance.lt(firstAmount)) {
      return `Insufficient ${firstAsset.symbol} balance`
    }
    if (secondAsset?.balance.lt(secondAmount)) {
      return `Insufficient ${secondAsset.symbol} balance`
    }
    return null
  }, [firstAmount, secondAmount, firstAsset, secondAsset])

  return (
    <>
      <div className={cn('inline-flex w-full flex-col gap-5', isModal && 'p-3 lg:px-6')}>
        {isAdd && strategy && <PoolTitle strategy={strategy} />}
        <div className='flex flex-col'>
          <div className='mb-5 flex flex-col gap-2'>
            <BalanceInput
              title={`${t('Asset')} 1`}
              asset={firstAsset}
              setAsset={isFromNative ? setFirstAddress : null}
              amount={firstAmount}
              onAmountChange={onFirstChange}
            />
            <BalanceInput
              title={`${t('Asset')} 2`}
              asset={secondAsset}
              setAsset={isToNative ? setSecondAddress : null}
              amount={secondAmount}
              onAmountChange={onSecondChange}
            />
          </div>
          {strategy ? (
            <>
              <div className='flex flex-col gap-4'>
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
                    <Paragraph>{formatAmount(strategy.account?.totalLp)} LP</Paragraph>
                  </div>
                  <div className='flex items-center justify-between'>
                    <Paragraph className='font-medium'>{t('Staked Liquidity')}</Paragraph>
                    <Paragraph>{formatAmount(strategy.account?.gaugeBalance)} LP</Paragraph>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className='flex flex-col gap-4'>
              <TextHeading className='text-lg'>{t('Starting Liquidity Info')}</TextHeading>
              <div className='flex flex-col gap-3'>
                <div className='flex items-center justify-between'>
                  <Paragraph className='font-medium'>
                    {t('[symbolA] per [symbolB]', {
                      symbolA: firstAsset?.symbol,
                      symbolB: secondAsset?.symbol,
                    })}
                  </Paragraph>
                  <Paragraph>{firstAmount && secondAmount ? formatAmount(firstAmount / secondAmount) : '-'}</Paragraph>
                </div>
              </div>
            </div>
          )}
          <div className='mt-4 flex flex-col gap-4 border-t border-neutral-700 pt-4'>
            {account ? (
              <div className='flex gap-4'>
                <PrimaryButton
                  className='flex-1'
                  disabled={addLoading || !firstAmount || !secondAmount || errorMsg}
                  loading={addLoading}
                  onClick={() =>
                    addLiquidity({
                      firstAsset,
                      secondAsset,
                      firstAmount,
                      secondAmount,
                      isStable: pairType === PAIR_TYPES.STABLE,
                      slippage,
                      deadline,
                      recipient: account,
                      chainId,
                    }).then(() => {
                      setFirstAmount('')
                      setSecondAmount('')
                    })
                  }
                >
                  {errorMsg || t('Add')}
                </PrimaryButton>
                {strategy && (
                  <SecondaryButton
                    className='flex-1'
                    disabled={stakeLoading || !firstAmount || !secondAmount || errorMsg}
                    loading={stakeLoading}
                    onClick={() =>
                      addAndStake({
                        pool: strategy,
                        pair,
                        firstAsset,
                        secondAsset,
                        firstAmount,
                        secondAmount,
                        isStable: pairType === PAIR_TYPES.STABLE,
                        slippage,
                        deadline,
                        recipient: account,
                        chainId,
                      }).then(() => {
                        setFirstAmount('')
                        setSecondAmount('')
                      })
                    }
                  >
                    {t('Add & Stake')}
                  </SecondaryButton>
                )}
              </div>
            ) : (
              <ConnectButton />
            )}
          </div>
        </div>
      </div>
    </>
  )
}
