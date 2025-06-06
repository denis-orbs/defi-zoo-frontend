'use client'

import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { PrimaryButton, TextButton } from '@/components/buttons/Button'
import CircleImage from '@/components/image/CircleImage'
import DoubleInput from '@/components/input/DoubleInput'
import { ModalBody, ModalFooter } from '@/components/modal'
import { Paragraph, TextHeading } from '@/components/typography'
import { warnToast } from '@/lib/notify'
import { formatAmount, isInvalidAmount } from '@/lib/utils'
import { useClipRemove } from '@/state/clip/hooks'
import { useDefiedgeRemove } from '@/state/defiedge/hooks'
import { useGammaRemove } from '@/state/gamma/hooks'
import { useIchiRemove } from '@/state/ichi/hooks'
import { Manager } from '@/state/pools/types'
import { useSteerRemove } from '@/state/steer/hooks'
import { useV1Remove } from '@/state/v1/hooks'
import { useSettings } from '@/stateV1/settings/hooks'

import PoolTitle from '../PoolTitle'

export default function RemovePosition({ setPopup, strategy, isManage = false }) {
  const [amount, setAmount] = useState('')
  const { slippage, deadline } = useSettings()
  const { mutateAsync: onV1Remove, isLoading: v1Pending } = useV1Remove()
  const { mutateAsync: onSteerRemove, isLoading: steerPending } = useSteerRemove()
  const { mutateAsync: onGammaRemove, isLoading: gammaPending } = useGammaRemove()
  const { mutateAsync: onIchiRemove, isLoading: ichiPending } = useIchiRemove()
  const { mutateAsync: onDefiedgeRemove, isLoading: defiedgePending } = useDefiedgeRemove()
  const { mutateAsync: onClipRemove, isLoading: clipPending } = useClipRemove()
  const { t } = useTranslation()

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

  // ============= Strategy Type Detection =============
  const isClipStrategy = strategy?.manager === Manager.CLIP
  const isGammaStrategy = strategy?.manager === Manager.GAMMA
  const isSteerStrategy = strategy?.manager === Manager.STEER

  // ============= Combined Strategy Values =============
  // Determine which mutation to use for Gamma/Clip/Steer strategies
  const strategyRemove = useMemo(() => {
    if (isClipStrategy) {
      return onClipRemove
    }
    if (isSteerStrategy) {
      return onSteerRemove
    }
    return onGammaRemove
  }, [isClipStrategy, isSteerStrategy, onClipRemove, onSteerRemove, onGammaRemove])

  // Combined loading state for Gamma/Clip/Steer
  const strategyPending = isClipStrategy ? clipPending : isSteerStrategy ? steerPending : gammaPending

  const onRemoveLiquidity = useCallback(() => {
    if (errorMsg) {
      warnToast(errorMsg, 'warn')
      return
    }
    if (!strategy.isFusion && !strategy.isGamma) {
      onV1Remove({
        pair: strategy,
        withdrawAmount: amount,
        slippage,
        deadline,
        firstAmount: firstAmount.toString(),
        secondAmount: secondAmount.toString(),
      }).then(callback)
    } else if (isClipStrategy || isGammaStrategy || isSteerStrategy) {
      strategyRemove({ pool: strategy, amount }).then(callback)
    } else if (strategy.manager === Manager.ICHI) {
      onIchiRemove({ pool: strategy, amount }).then(callback)
    } else if (strategy.manager === Manager.DEFIEDGE) {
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
    strategyRemove,
    onIchiRemove,
    onDefiedgeRemove,
    isClipStrategy,
    isGammaStrategy,
    isSteerStrategy,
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
                <CircleImage className='h-4 w-4' src={strategy.token0.logoURI} alt='token 0 logo' />
                <Paragraph className='font-medium'>{strategy.token0.symbol}</Paragraph>
              </div>
              <Paragraph>{formatAmount(firstAmount)}</Paragraph>
            </div>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-1'>
                <CircleImage className='h-4 w-4' src={strategy.token1.logoURI} alt='token 1 logo' />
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
          disabled={v1Pending || strategyPending || ichiPending || defiedgePending || steerPending}
          onClick={onRemoveLiquidity}
        >
          {t('Remove')}
        </PrimaryButton>
      </ModalFooter>
    </>
  )
}
