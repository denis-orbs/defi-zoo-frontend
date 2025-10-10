'use client'

import { Position } from '@cryptoalgebra/custom-pools-sdk'
import React, { useEffect, useState } from 'react'
import { Address } from 'viem'

import { EmphasisButton, PrimaryButton } from '@/components/buttons/Button'
import { IntegralEnterAmounts } from '@/components/common/AddLiquidity/Integral/IntegralEnterAmounts'
import Modal, { ModalBody } from '@/components/modal'
import { useIntegralIncreaseLiquidity } from '@/state/integral/positions/hooks'

interface IntegralIncreaseLiquidityModalProps {
  position: {
    id: number
    position: {
      token0: Address
      token1: Address
      pool: Address
    }
    uncheckedPosition?: Position
  }
}

export default function IntegralIncreaseLiquidityModal({ position }: IntegralIncreaseLiquidityModalProps) {
  const [isOpen, onClose] = useState<boolean>(false)
  const {
    currencyA,
    currencyB,
    mintInfo,
    hasEnoughBalance,
    validationMessage,
    isPending,
    isSuccess,
    increaseLiquidity,
  } = useIntegralIncreaseLiquidity(position)
  useEffect(() => {
    if (isSuccess) {
      onClose(false)
    }
  }, [isSuccess])
  return (
    <>
      <EmphasisButton
        onClick={() => {
          onClose(true)
        }}
      >
        Increase
      </EmphasisButton>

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
          <PrimaryButton className='w-full' disabled={isPending || !hasEnoughBalance} onClick={increaseLiquidity}>
            {validationMessage || 'Increase Liquidity'}
          </PrimaryButton>
        </ModalBody>
      </Modal>
    </>
  )
}
