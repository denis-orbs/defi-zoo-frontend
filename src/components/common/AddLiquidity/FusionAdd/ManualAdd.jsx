'use client'

import { useTranslations } from 'next-intl'
import React from 'react'
import { useAccount } from 'wagmi'

import { PrimaryButton } from '@/components/buttons/Button'
import ConnectButton from '@/components/buttons/ConnectButton'
import { warnToast } from '@/lib/notify'
import { useAlgebraDeposit } from '@/state/algebra/hooks'
import { Field } from '@/stateV1/fusion/actions'
import { useSettings } from '@/stateV1/settings/hooks'

export default function ManualAdd({ baseCurrency, quoteCurrency, mintInfo }) {
  const { address: account } = useAccount()
  const { errorMessage } = mintInfo
  const amountA = mintInfo.parsedAmounts[Field.CURRENCY_A]
  const amountB = mintInfo.parsedAmounts[Field.CURRENCY_B]
  const { slippage, deadline } = useSettings()
  const t = useTranslations()
  const { mutate: deposit, isPending: pending } = useAlgebraDeposit()

  const onAddLiquidity = () => {
    if (errorMessage) {
      warnToast(errorMessage, 'warn')
      return
    }

    console.log('ABOUT TO DEPOSIT')

    console.log({
      pool: mintInfo.pool,
      amount0: amountA.toExact(),
      amount1: amountB.toExact(),
      position: mintInfo.position,
      slippage,
      deadline,
      useNative: baseCurrency.isNative ? baseCurrency : quoteCurrency.isNative ? quoteCurrency : undefined,
      createPool: mintInfo.noLiquidity,
    })

    deposit({
      pool: mintInfo.pool,
      amount0: amountA.toExact(),
      amount1: amountB.toExact(),
      position: mintInfo.position,
      slippage,
      deadline,
      useNative: baseCurrency.isNative ? baseCurrency : quoteCurrency.isNative ? quoteCurrency : undefined,
      createPool: mintInfo.noLiquidity,
    })
  }

  if (!account) {
    return <ConnectButton className='w-full' />
  }

  return (
    <PrimaryButton disabled={pending} onClick={onAddLiquidity} className='w-full'>
      {t('Add Liquidity')}
    </PrimaryButton>
  )
}
