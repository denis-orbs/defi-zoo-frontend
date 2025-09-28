'use client'

import { CurrencyAmount, unwrappedToken } from '@cryptoalgebra/custom-pools-sdk'
import React, { useEffect, useState } from 'react'

import { OutlinedButton, PrimaryButton } from '@/components/buttons/Button'
import Modal, { ModalBody } from '@/components/modal'
import CustomSlider from '@/components/slider'
import { formatAmount } from '@/lib/utils'
import { useIntegralRemoveLiquidity } from '@/state/integral/positions/hooks'
import { FormattedIntegralPosition } from '@/state/integral/types'

interface IntegralRemoveLiquidityModalProps {
  position: FormattedIntegralPosition
}

export default function IntegralRemoveLiquidityModal({ position }: IntegralRemoveLiquidityModalProps) {
  const [isOpen, onClose] = useState<boolean>(false)
  const { percent, setPercent, data, removeLiquidity, isPending, isSuccess } = useIntegralRemoveLiquidity(position)

  useEffect(() => {
    if (isSuccess) {
      onClose(false)
    }
  }, [isSuccess])
  return (
    <>
      <OutlinedButton
        disabled={position.liquidity === '0'}
        onClick={() => {
          onClose(true)
        }}
      >
        Remove
      </OutlinedButton>

      <Modal
        isOpen={isOpen}
        closeModal={() => onClose(false)}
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
            {data.amount0Min && data.amount1Min && (
              <div className='mt-3 rounded-lg bg-neutral-800 p-3'>
                <p className='mb-2 text-xs text-neutral-400'>Minimum amounts (with 0.5% slippage tolerance):</p>
                <div className='space-y-1 text-xs'>
                  <div className='flex justify-between'>
                    <span>{position.pool.token0.symbol} Min:</span>
                    <span>
                      {formatAmount(
                        CurrencyAmount.fromRawAmount(
                          unwrappedToken(position.uncheckedPosition.pool.token0),
                          data.amount0Min,
                        ).toSignificant(24),
                        false,
                        6,
                      )}
                    </span>
                  </div>
                  <div className='flex justify-between'>
                    <span>{position.pool.token1.symbol} Min:</span>
                    <span>
                      {formatAmount(
                        CurrencyAmount.fromRawAmount(
                          unwrappedToken(position.uncheckedPosition.pool.token1),
                          data.amount1Min,
                        ).toSignificant(24),
                        false,
                        6,
                      )}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
          <PrimaryButton
            className='w-full'
            disabled={
              percent === 0 ||
              isPending ||
              !data.amount0Min ||
              !data.amount1Min ||
              !data.liquidity ||
              data.liquidity.toString() === '0' ||
              position.liquidity === '0'
            }
            onClick={removeLiquidity}
          >
            Remove Liquidity
          </PrimaryButton>
        </ModalBody>
      </Modal>
    </>
  )
}
