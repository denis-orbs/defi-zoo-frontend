'use client'

import { INITIAL_POOL_FEE, Percent } from '@cryptoalgebra/custom-pools-sdk'
import React, { useEffect, useState } from 'react'
import { useChainId } from 'wagmi'

import { PrimaryButton, SecondaryButton } from '@/components/buttons/Button'
import { IntegralEnterAmounts } from '@/components/common/AddLiquidity/Integral/IntegralEnterAmounts'
import Modal, { ModalBody } from '@/components/modal'
import { useCurrency } from '@/hooks/fusion/Tokens'
import { useDerivedMintInfo } from '@/state/integral/pools/mintStore'
import { useIncreaseLiquidityIntegral } from '@/state/integral/positions/hooks'
import { FormattedIntegralPosition } from '@/state/integral/types'
import { Field } from '@/stateV1/fusion/actions'
import { useSettings } from '@/stateV1/settings/hooks'

interface IntegralIncreaseLiquidityModalProps {
  position: FormattedIntegralPosition
}

export default function IntegralIncreaseLiquidityModal({ position }: IntegralIncreaseLiquidityModalProps) {
  const [isOpen, onClose] = useState<boolean>(false)
  const chainId = useChainId()
  const { deadline } = useSettings()
  const { mutateAsync: onIncreaseLiquidity, isPending, isSuccess } = useIncreaseLiquidityIntegral()

  const token0 = position.position?.token0
  const token1 = position.position?.token1

  const currencyA = useCurrency(token0)
  const currencyB = useCurrency(token1)

  const mintInfo = useDerivedMintInfo(
    currencyA,
    currencyB,
    position.position?.pool,
    INITIAL_POOL_FEE,
    currencyA,
    position.uncheckedPosition || undefined,
  )

  const slippageTolerance = new Percent(5, 1000) // 0.5%

  const amount0Desired = mintInfo.parsedAmounts?.[Field.CURRENCY_A]?.toExact() || ''
  const amount1Desired = mintInfo.parsedAmounts?.[Field.CURRENCY_B]?.toExact() || ''

  const amount0Min = mintInfo.parsedAmounts?.[Field.CURRENCY_A]
    ? mintInfo.parsedAmounts[Field.CURRENCY_A]
        .multiply(new Percent(1, 1).subtract(slippageTolerance))
        .quotient.toString()
    : ''
  const amount1Min = mintInfo.parsedAmounts?.[Field.CURRENCY_B]
    ? mintInfo.parsedAmounts[Field.CURRENCY_B]
        .multiply(new Percent(1, 1).subtract(slippageTolerance))
        .quotient.toString()
    : ''

  useEffect(() => {
    if (isSuccess) {
      onClose(false)
    }
  }, [isSuccess])
  return (
    <>
      <SecondaryButton
        onClick={() => {
          onClose(true)
        }}
      >
        Increase
      </SecondaryButton>

      <Modal
        isOpen={isOpen}
        closeModal={() => onClose(false)}
        zIndex={50}
        background='bg-neutral-900'
        isIntl={false}
        title='Increase Liquidity'
      >
        <ModalBody className=''>
          <IntegralEnterAmounts currencyA={currencyA} currencyB={currencyB} mintInfo={mintInfo} />
          <PrimaryButton
            className='w-full'
            disabled={isPending}
            onClick={() => {
              onIncreaseLiquidity({
                pool: mintInfo.pool,
                tokenId: Number(position.id),
                amount0Desired,
                amount1Desired,
                amount0Min,
                amount1Min,
                deadline,
                chainId,
              })
            }}
          >
            Increase Liquidity
          </PrimaryButton>
        </ModalBody>
      </Modal>
    </>
  )
}
