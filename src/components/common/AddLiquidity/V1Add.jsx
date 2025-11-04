'use client'

import BigNumber from 'bignumber.js'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { formatUnits } from 'viem'
import { useAccount, useChainId } from 'wagmi'

import { PrimaryButton, SecondaryButton } from '@/components/buttons/Button'
import ConnectButton from '@/components/buttons/ConnectButton'
import BalanceInput from '@/components/input/BalanceInput'
import { Paragraph, TextHeading } from '@/components/typography'
import { NATIVE_CURRENCY } from '@/config'
import { PAIR_TYPES, ZERO_ADDRESS } from '@/constant'
import { useCurrencyBalance } from '@/hooks/fusion/useCurrencyBalances'
import { JSBI, NATIVE_WRAPPED } from '@/lib/sdk'
import { cn, formatAmount, isInvalidAmount, unwrappedSymbol, wrappedAddress } from '@/lib/utils'
import PoolTitle from '@/modules/PoolTitle'
import { useUserBalances } from '@/state/assets'
import { usePools } from '@/state/pools'
import { selectClassicPoolForAssets } from '@/state/pools/selectors'
import { useV1Add, useV1AddAndStake } from '@/state/v1/hooks'
import { useSettings } from '@/stateV1/settings/hooks'
import { PlusCircleIcon } from '@/svgs'

export default function V1Add({ pairType, isModal, isAdd, firstAsset, secondAsset }) {
  const [firstAmount, setFirstAmount] = useState('')
  const [secondAmount, setSecondAmount] = useState('')
  const { address: account } = useAccount()
  const chainId = useChainId()
  const { slippage, deadline } = useSettings()
  const { mutate: addLiquidity, isPending: addPending } = useV1Add()
  const { mutate: addAndStake, isPending: stakePending } = useV1AddAndStake()
  const { data: pools } = usePools()
  const { t } = useTranslation()
  const { data: assets } = useUserBalances()
  const nativeFormattedBalance = assets?.find(ele => ele.isNative).formattedBalance

  const strategy = useMemo(
    () =>
      selectClassicPoolForAssets({
        pools: pools || [],
        firstAddress: wrappedAddress(firstAsset),
        secondAddress: wrappedAddress(secondAsset),
        pairType,
      }),
    [pools, firstAsset, secondAsset, pairType],
  )

  const getBalance = (asset, nativeBalance, allAssets) => {
    if (!asset) {
      return new BigNumber(0)
    }

    if (asset?.isNative) {
      const nativeBal = new BigNumber(nativeBalance || 0)
      const wrappedAsset = allAssets?.find(
        a => a.address?.toLowerCase() === NATIVE_WRAPPED[chainId].address?.toLowerCase(),
      )
      const wrappedBal = wrappedAsset?.formattedBalance
        ? new BigNumber(wrappedAsset.formattedBalance)
        : new BigNumber(0)
      return nativeBal.plus(wrappedBal)
    }

    if (asset?.symbol?.toLowerCase() === NATIVE_WRAPPED[chainId].symbol?.toLowerCase()) {
      const nativeBal = new BigNumber(nativeBalance || 0)
      const wrappedBal = asset?.formattedBalance ? new BigNumber(asset.formattedBalance) : new BigNumber(0)
      return nativeBal.plus(wrappedBal)
    }

    return asset?.formattedBalance ? new BigNumber(asset.formattedBalance) : new BigNumber(0)
  }

  const isFromNative = firstAsset?.isNative || firstAsset?.address === NATIVE_WRAPPED[chainId].address.toLowerCase()
  const isToNative = secondAsset?.isNative || secondAsset?.address === NATIVE_WRAPPED[chainId].address.toLowerCase()

  const wrappedNativeBalance = useCurrencyBalance(NATIVE_WRAPPED[chainId])

  const firstBalance = useMemo(
    () => getBalance(firstAsset, nativeFormattedBalance, assets),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [firstAsset, nativeFormattedBalance, assets],
  )

  const secondBalance = useMemo(
    () => getBalance(secondAsset, nativeFormattedBalance, assets),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [secondAsset, nativeFormattedBalance, assets],
  )
  /* eslint-disable */
  const amountToWrap = useMemo(() => {
    if (!firstAmount || !secondAmount || !firstAsset || !secondAsset || !wrappedNativeBalance) {
      return
    }

    let result
    if (isFromNative) {
      const amount = new BigNumber(firstAmount)
        .times(new BigNumber(10).pow(firstAsset.decimals))
        .integerValue(BigNumber.ROUND_DOWN)
        .toString()
      const amountBN = JSBI.BigInt(amount)

      if (JSBI.greaterThan(amountBN, wrappedNativeBalance.numerator)) {
        const toWrap = JSBI.subtract(amountBN, wrappedNativeBalance.numerator)
        result = formatUnits(BigInt(toWrap.toString()), NATIVE_CURRENCY[chainId].decimals)
      }
    }

    if (isToNative) {
      const amount = new BigNumber(secondAmount)
        .times(new BigNumber(10).pow(secondAsset.decimals))
        .integerValue(BigNumber.ROUND_DOWN)
        .toString()
      const amountBN = JSBI.BigInt(amount)

      if (JSBI.greaterThan(amountBN, wrappedNativeBalance.numerator)) {
        const toWrap = JSBI.subtract(amountBN, wrappedNativeBalance.numerator)
        result = formatUnits(BigInt(toWrap.toString()), NATIVE_CURRENCY[chainId].decimals)
      }
    }

    return result
  }, [firstAmount, secondAmount, firstAsset, secondAsset, wrappedNativeBalance, isFromNative, isToNative, chainId])
  /* eslint-enable */

  const onFirstChange = useCallback(
    val => {
      setFirstAmount(val)
      if (strategy) {
        const isReverse = wrappedAddress(secondAsset) === strategy.token0.address
        const token0Reserve = new BigNumber(isReverse ? strategy.token1.reserve : strategy.token0.reserve)
        const token1Reserve = new BigNumber(isReverse ? strategy.token0.reserve : strategy.token1.reserve)
        const isEmpty = token0Reserve.eq(0) && token1Reserve.eq(0)
        if (!isEmpty) {
          const newSecondAmount = val
            ? token1Reserve
                .times(val)
                .div(token0Reserve)
                .dp(secondAsset?.decimals || 0)
                .toString(10)
            : ''
          setSecondAmount(newSecondAmount)
        }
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
        const isEmpty = token0Reserve.eq(0) && token1Reserve.eq(0)
        if (!isEmpty) {
          const newFirstAmount = val
            ? token0Reserve
                .times(val)
                .div(token1Reserve)
                .dp(firstAsset?.decimals || 0)
                .toString(10)
            : ''

          setFirstAmount(newFirstAmount)
        }
      }
    },
    [strategy, firstAsset],
  )

  const errorMsg = useMemo(() => {
    if (isInvalidAmount(firstAmount) || isInvalidAmount(secondAmount)) {
      return 'Enter Token amount'
    }

    if (isFromNative && amountToWrap) {
      const balanceToCheck = new BigNumber(nativeFormattedBalance || 0)
      if (new BigNumber(amountToWrap).gt(balanceToCheck)) {
        return `Insufficient ${firstAsset?.symbol} balance`
      }
    }
    if (new BigNumber(firstAmount || 0).gt(firstBalance)) {
      return `Insufficient ${firstAsset?.symbol} balance`
    }

    if (isToNative && amountToWrap) {
      const balanceToCheck = new BigNumber(nativeFormattedBalance || 0)
      if (new BigNumber(amountToWrap).gt(balanceToCheck)) {
        return `Insufficient ${secondAsset?.symbol} balance`
      }
    }
    if (new BigNumber(secondAmount || 0).gt(secondBalance)) {
      return `Insufficient ${secondAsset?.symbol} balance`
    }

    return null
  }, [
    firstAmount,
    secondAmount,
    firstBalance,
    secondBalance,
    firstAsset,
    secondAsset,
    isFromNative,
    isToNative,
    amountToWrap,
    nativeFormattedBalance,
  ])

  const onAddLiquidity = useCallback(() => {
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
      amountToWrap: amountToWrap?.toString(),
    })
  }, [
    firstAmount,
    secondAmount,
    amountToWrap,
    firstAsset,
    secondAsset,
    pairType,
    slippage,
    deadline,
    account,
    chainId,
    addLiquidity,
  ])
  console.log('firstBalance', firstBalance)
  console.log('secondBalance', secondBalance)
  return (
    <>
      <div className={cn('inline-flex w-full flex-col gap-5', isModal && 'p-3 lg:px-6')}>
        {isAdd && strategy && <PoolTitle strategy={strategy} />}
        <div className='flex flex-col'>
          <div className='mb-5 flex flex-col gap-2'>
            <BalanceInput
              title={`${t('Asset')} 1`}
              asset={firstAsset}
              amount={firstAmount}
              onAmountChange={onFirstChange}
              maxBalance={isFromNative ? firstBalance : null}
            />
            <PlusCircleIcon className='h-8 w-8 self-center stroke-primary-800' />
            <BalanceInput
              title={`${t('Asset')} 2`}
              asset={secondAsset}
              amount={secondAmount}
              onAmountChange={onSecondChange}
              maxBalance={isToNative ? secondBalance : null}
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
                  disabled={addPending || stakePending || !firstAmount || !secondAmount || errorMsg}
                  loading={addPending}
                  onClick={onAddLiquidity}
                >
                  {errorMsg || (addPending ? t('Adding...') : t('Add'))}
                </PrimaryButton>
                {strategy &&
                  strategy?.gauge &&
                  strategy?.gauge?.address !== ZERO_ADDRESS &&
                  strategy?.gauge?.isAlive && (
                    <SecondaryButton
                      className='flex-1'
                      disabled={addPending || stakePending || !firstAmount || !secondAmount || errorMsg}
                      loading={stakePending}
                      onClick={() => {
                        addAndStake({
                          pool: strategy,
                          firstAsset,
                          secondAsset,
                          firstAmount,
                          secondAmount,
                          isStable: pairType === PAIR_TYPES.STABLE,
                          slippage,
                          deadline,
                          recipient: account,
                          chainId,
                          amountToWrap: amountToWrap?.toString(),
                        })
                      }}
                    >
                      {stakePending ? t('Adding & Staking...') : t('Add & Stake')}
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
