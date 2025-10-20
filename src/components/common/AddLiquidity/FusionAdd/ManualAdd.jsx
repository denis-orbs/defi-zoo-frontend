'use client'

import { useTranslation } from 'react-i18next'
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
  const { t } = useTranslation()
  const { mutate: deposit, isPending: pending } = useAlgebraDeposit()

  const onAddLiquidity = () => {
    if (errorMessage) {
      warnToast(errorMessage, 'warn')
      return
    }

    deposit({
      pool: mintInfo.pool,
      currencyA: mintInfo.currencies.CURRENCY_A,
      currencyB: mintInfo.currencies.CURRENCY_B,
      amount0: amountA?.toExact?.() ?? '0',
      amount1: amountB?.toExact?.() ?? '0',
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
