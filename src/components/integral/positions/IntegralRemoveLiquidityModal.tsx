'use client'

import { CurrencyAmount, Percent } from '@cryptoalgebra/custom-pools-sdk'
import React, { useMemo, useState } from 'react'
import { useChainId } from 'wagmi'

import { PrimaryButton } from '@/components/buttons/Button'
import Modal, { ModalBody } from '@/components/modal'
import CustomSlider from '@/components/slider'
import { formatAmount } from '@/lib/utils'
import { useRemoveLiquidityIntegral } from '@/state/integral/positions/hooks'
import { FormattedIntegralPosition } from '@/state/integral/types'
import { useSettings } from '@/stateV1/settings/hooks'

interface IntegralRemoveLiquidityModalProps {
  isOpen: boolean
  onClose: () => void
  position: FormattedIntegralPosition
}

export default function IntegralRemoveLiquidityModal({ isOpen, onClose, position }: IntegralRemoveLiquidityModalProps) {
  const { deadline } = useSettings()
  const chainId = useChainId()
  const [percent, setPercent] = useState(0)
  const { mutateAsync: onIntegralRemove, isPending } = useRemoveLiquidityIntegral()
  const data = useMemo(() => {
    const liquidityPercentage = new Percent(percent, 100)

    const liquidity = position.uncheckedPosition?.liquidity
      ? liquidityPercentage.multiply(position.uncheckedPosition.liquidity).quotient
      : undefined

    const discountedAmount0 = position.uncheckedPosition
      ? liquidityPercentage.multiply(position.uncheckedPosition.amount0.quotient).quotient
      : undefined
    const discountedAmount1 = position.uncheckedPosition
      ? liquidityPercentage.multiply(position.uncheckedPosition.amount1.quotient).quotient
      : undefined
    const liquidityValue0 = discountedAmount0
      ? CurrencyAmount.fromRawAmount(position.uncheckedPosition.pool.token0, discountedAmount0)
      : undefined
    const liquidityValue1 = discountedAmount1
      ? CurrencyAmount.fromRawAmount(position.uncheckedPosition.pool.token1, discountedAmount1)
      : undefined
    return {
      liquidityPercentage,
      liquidityValue0,
      liquidityValue1,
      liquidity,
    }
  }, [percent, position.uncheckedPosition])

  return (
    <Modal
      isOpen={isOpen}
      closeModal={onClose}
      zIndex={50}
      background='bg-neutral-900'
      isIntl={false}
      title='Remove Liquidity'
    >
      <ModalBody className=''>
        <CustomSlider percent={percent} onPercentChange={setPercent} />
        <div className='mb-6'>
          <p className='mb-3 text-sm font-medium text-neutral-400'>Token Amounts</p>
          <div className='space-y-2'>
            <div className='flex justify-between'>
              <span>{position.pool.token0.symbol}</span>
              <span>{formatAmount(data.liquidityValue0?.toSignificant(24), false, 6)}</span>
            </div>
            <div className='flex justify-between'>
              <span>{position.pool.token1.symbol}</span>
              <span>{formatAmount(data.liquidityValue1?.toSignificant(24), false, 6)}</span>
            </div>
          </div>
        </div>
        <PrimaryButton
          className='w-full'
          disabled={percent === 0 || isPending}
          onClick={() => {
            if (data.liquidity && data.liquidityValue0 && data.liquidityValue1) {
              onIntegralRemove({
                tokenId: Number(position.id),
                liquidity: data.liquidity.toString(),
                amount0Min: data.liquidityValue0.quotient.toString(),
                amount1Min: data.liquidityValue1.quotient.toString(),
                deadline,
                chainId,
              })
            }
          }}
        >
          Remove Liquidity
        </PrimaryButton>
      </ModalBody>
    </Modal>
  )
}
