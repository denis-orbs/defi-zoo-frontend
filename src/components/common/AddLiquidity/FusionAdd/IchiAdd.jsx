'use client'

import BigNumber from 'bignumber.js'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { zeroAddress } from 'viem'
import { useAccount, useChainId } from 'wagmi'

import { PrimaryButton, SecondaryButton } from '@/components/buttons/Button'
import ConnectButton from '@/components/buttons/ConnectButton'
import BalanceInput from '@/components/input/BalanceInput'
import { Paragraph, TextHeading } from '@/components/typography'
import { WRAPPED_NATIVE } from '@/config/tokens'
import { warnToast } from '@/lib/notify'
import { cn, formatAmount, isInvalidAmount, unwrappedSymbol } from '@/lib/utils'
import PoolTitle from '@/modules/PoolTitle'
import { useUserBalances } from '@/state/assets'
import { useIchiAddAndStake, useIchiDeposit } from '@/state/ichi/hooks'
import { useSettings } from '@/stateV1/settings/hooks'

export default function IchiAdd({ strategy, isAdd, isModal }) {
  const [amount, setAmount] = useState('')
  const { mutateAsync: onIchiAddAndStake, isPending: pending } = useIchiAddAndStake()
  const { mutateAsync: onIchiDeposit, isPending: pendingDeposit } = useIchiDeposit()
  const chainId = useChainId()
  const { address: account } = useAccount()
  const { data: assets } = useUserBalances()
  const { slippage } = useSettings()
  const nativeBalance = assets?.find(ele => ele.isNative).formattedBalance

  const depositToken = assets?.find(ele => ele.address?.toLowerCase() === strategy?.depositToken?.toLowerCase())
  const { t } = useTranslation()

  const isDouble = useMemo(() => depositToken?.symbol === WRAPPED_NATIVE[chainId].symbol, [depositToken, chainId])

  const balance = useMemo(() => {
    if (!depositToken?.formattedBalance) return new BigNumber(0)
    if (isDouble) {
      return new BigNumber(depositToken.formattedBalance).plus(nativeBalance || 0)
    }
    return new BigNumber(depositToken.formattedBalance)
  }, [depositToken, isDouble, nativeBalance])

  const amountToWrap = useMemo(() => {
    let final
    if (new BigNumber(depositToken?.formattedBalance || 0).lt(amount)) {
      final = new BigNumber(amount).minus(depositToken?.formattedBalance || 0)
    }
    return final
  }, [amount, depositToken])

  const errorMsg = useMemo(() => {
    if (isInvalidAmount(amount)) {
      return 'Invalid Amount'
    }
    if (balance.lt(amount)) {
      return 'Insufficient Balance'
    }
    return null
  }, [balance, amount])

  const onAddLiquidityAndStake = useCallback(() => {
    if (errorMsg) {
      warnToast(errorMsg)
    } else {
      onIchiAddAndStake({
        pool: strategy,
        amount,
        amountToWrap,
        slippage,
      })
    }
  }, [strategy, amount, amountToWrap, slippage, errorMsg, onIchiAddAndStake])

  const onAddLiquidity = useCallback(() => {
    if (errorMsg) {
      warnToast(errorMsg)
    } else {
      onIchiDeposit({
        pool: strategy,
        amount,
        amountToWrap: amountToWrap?.toString(),
        slippage,
      })
    }
  }, [strategy, amount, amountToWrap, slippage, errorMsg, onIchiDeposit])
  return (
    <>
      <div className={cn('inline-flex w-full flex-col gap-5', isModal && 'p-3 lg:px-6')}>
        {isAdd && strategy && <PoolTitle strategy={strategy} />}
        <div className='flex flex-col gap-4'>
          <BalanceInput
            title={t('Asset')}
            asset={depositToken}
            maxBalance={isDouble ? balance : null}
            amount={amount}
            onAmountChange={setAmount}
          />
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
          <div className='flex flex-col gap-4 border-t border-neutral-700 pt-4'>
            <TextHeading className='text-lg'>{t('My Info')}</TextHeading>
            <div className='flex flex-col gap-3'>
              <div className='flex items-center justify-between'>
                <Paragraph className='font-medium'>{t('Pooled Liquidity')}</Paragraph>
                <Paragraph>{formatAmount(strategy.account?.totalLp)} LP</Paragraph>
              </div>
              {strategy && strategy.gauge.address !== zeroAddress && (
                <div className='flex items-center justify-between'>
                  <Paragraph className='font-medium'>{t('Staked Liquidity')}</Paragraph>
                  <Paragraph>{formatAmount(strategy.account?.gaugeBalance)} LP</Paragraph>
                </div>
              )}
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
              disabled={pendingDeposit}
              onClick={() => {
                onAddLiquidity()
              }}
              className='w-full'
            >
              {t('Add Liquidity')}
            </SecondaryButton>
            {strategy && strategy.gauge.address !== zeroAddress && (
              <PrimaryButton
                disabled={pending}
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
