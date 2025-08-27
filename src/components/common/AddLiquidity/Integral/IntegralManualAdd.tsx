'use client'

import { useTranslation } from 'react-i18next'
import { useAccount } from 'wagmi'

import { PrimaryButton } from '@/components/buttons/Button'
import ConnectButton from '@/components/buttons/ConnectButton'
import { warnToast } from '@/lib/notify'
import { useAlgebraIntegralDeposit } from '@/state/integral/pools/hooks'
import { Field } from '@/stateV1/fusion/actions'
import { useSettings } from '@/stateV1/settings/hooks'

export default function IntegralManualAdd({ mintInfo }) {
  const { address: account } = useAccount()
  const { errorMessage } = mintInfo
  const amountA = mintInfo.parsedAmounts[Field.CURRENCY_A]
  const amountB = mintInfo.parsedAmounts[Field.CURRENCY_B]
  const { slippage, deadline } = useSettings()
  const { t } = useTranslation()
  const { mutate: depositIntegral, isPending } = useAlgebraIntegralDeposit()

  const onAddLiquidity = () => {
    if (errorMessage) {
      warnToast(errorMessage, { type: 'warn' })
      return
    }

    depositIntegral({
      pool: mintInfo.pool,
      amount0: amountA.toExact(),
      amount1: amountB.toExact(),
      position: mintInfo.position,
      slippage,
      deadline,
      deployer: mintInfo.pool.deployer,
    })
  }

  if (!account) {
    return <ConnectButton className='w-full' />
  }

  return (
    <PrimaryButton disabled={isPending} onClick={onAddLiquidity} className='w-full'>
      {t('Create Position')}
    </PrimaryButton>
  )
}
