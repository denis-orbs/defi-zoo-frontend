'use client'

import { useTranslations } from 'next-intl'
import React, { useCallback, useMemo, useState } from 'react'

import { PrimaryButton, TextButton } from '@/components/buttons/Button'
import CircleImage from '@/components/image/CircleImage'
import DoubleInput from '@/components/input/DoubleInput'
import { ModalBody, ModalFooter } from '@/components/modal'
import { Paragraph, TextHeading } from '@/components/typography'
import { GAMMA_TYPES } from '@/constant'
import { useV1Remove } from '@/hooks/useV1Liquidity'
import { warnToast } from '@/lib/notify'
import { formatAmount, isInvalidAmount } from '@/lib/utils'
import { useDefiedgeRemove } from '@/state/defiedge/hooks'
import { useGammaRemove } from '@/state/gamma/hooks'
import { useIchiRemove } from '@/state/ichi/hooks'
import { useSettings } from '@/stateV1/settings/hooks'

import PoolTitle from '../PoolTitle'

export default function RemovePosition({ setPopup, strategy, isManage = false }) {
  const [amount, setAmount] = useState('')
  const { slippage, deadline } = useSettings()
  const { onV1Remove, pending: v1Pending } = useV1Remove()
  const { mutateAsync: onGammaRemove, pending: gammaPending } = useGammaRemove()
  const { mutateAsync: onIchiRemove, pending: ichiPending } = useIchiRemove()
  const { mutateAsync: onDefiedgeRemove, pending: defiedgePending } = useDefiedgeRemove()
  const t = useTranslations()

  const balance = strategy.account.lpBalance
  const firstAmount = useMemo(
    () => strategy.token0.reserve && (strategy.token0.reserve * (amount || 0)) / strategy.totalSupply,
    [strategy, amount],
  )

  const secondAmount = useMemo(
    () => (strategy.token1.reserve * (amount || 0)) / strategy.totalSupply,
    [strategy, amount],
  )

  const errorMsg = useMemo(() => {
    if (isInvalidAmount(amount)) {
      return 'Invalid Amount'
    }
    if (!balance || balance.lt(amount)) {
      return 'Insufficient Balance'
    }
    return null
  }, [amount, balance])

  const callback = useCallback(() => {
    setAmount('')
    setPopup(false)
  }, [setPopup])

  const onRemoveLiquidity = useCallback(() => {
    if (errorMsg) {
      warnToast(errorMsg, 'warn')
      return
    }
    if (['Stable', 'Volatile'].includes(strategy.title)) {
      onV1Remove(strategy, amount, slippage, deadline, firstAmount, secondAmount, callback)
    } else if (GAMMA_TYPES.includes(strategy.type)) {
      onGammaRemove({ pool: strategy, amount }).then(callback)
    } else if (strategy.title.includes('Yield')) {
      onIchiRemove({ pool: strategy, amount }).then(callback)
    } else if (strategy.title.includes('DefiEdge')) {
      onDefiedgeRemove({ pool: strategy, amount }).then(callback)
    }
  }, [
    strategy,
    amount,
    slippage,
    deadline,
    firstAmount,
    secondAmount,
    errorMsg,
    callback,
    onV1Remove,
    onGammaRemove,
    onIchiRemove,
    onDefiedgeRemove,
  ])

  return (
    <>
      <ModalBody>
        {!isManage && <PoolTitle strategy={strategy} />}
        <DoubleInput
          title='Amount'
          pair={strategy}
          balance={balance}
          symbol={strategy.symbol}
          amount={amount}
          onAmountChange={setAmount}
          autoFocus
        />
        <div className='flex flex-col gap-4'>
          <TextHeading className='text-lg'>{t('You will receive')}</TextHeading>
          <div className='flex flex-col gap-3'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-1'>
                <CircleImage className='h-4 w-4' src={strategy.token0.logoURI} alt='thena logo' />
                <Paragraph className='font-medium'>{strategy.token0.symbol}</Paragraph>
              </div>
              <Paragraph>{formatAmount(firstAmount)}</Paragraph>
            </div>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-1'>
                <CircleImage className='h-4 w-4' src={strategy.token1.logoURI} alt='thena logo' />
                <Paragraph className='font-medium'>{strategy.token1.symbol}</Paragraph>
              </div>
              <Paragraph>{formatAmount(secondAmount)}</Paragraph>
            </div>
          </div>
        </div>
      </ModalBody>
      <ModalFooter className='flex flex-col-reverse gap-4 lg:flex-row'>
        <TextButton className='w-full' onClick={() => setPopup(false)}>
          {t('Cancel')}
        </TextButton>
        <PrimaryButton
          className='w-full'
          disabled={v1Pending || gammaPending || ichiPending || defiedgePending}
          onClick={() => {
            onRemoveLiquidity()
          }}
        >
          {t('Remove')}
        </PrimaryButton>
      </ModalFooter>
    </>
  )
}
