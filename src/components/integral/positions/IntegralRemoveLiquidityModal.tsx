'use client'

import { CurrencyAmount, Percent, unwrappedToken } from '@cryptoalgebra/custom-pools-sdk'
import React, { useEffect, useMemo, useState } from 'react'
import { useChainId } from 'wagmi'

import { PrimaryButton, SecondaryButton } from '@/components/buttons/Button'
import Modal, { ModalBody } from '@/components/modal'
import CustomSlider from '@/components/slider'
import { formatAmount } from '@/lib/utils'
import { useRemoveLiquidityIntegral } from '@/state/integral/positions/hooks'
import { FormattedIntegralPosition } from '@/state/integral/types'
import { useSettings } from '@/stateV1/settings/hooks'

interface IntegralRemoveLiquidityModalProps {
  position: FormattedIntegralPosition
}

export default function IntegralRemoveLiquidityModal({ position }: IntegralRemoveLiquidityModalProps) {
  const [isOpen, onClose] = useState<boolean>(false)
  const { deadline } = useSettings()
  const chainId = useChainId()
  const [percent, setPercent] = useState(0)
  const { mutateAsync: onIntegralRemove, isPending, isSuccess } = useRemoveLiquidityIntegral()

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
      ? CurrencyAmount.fromRawAmount(unwrappedToken(position.uncheckedPosition.pool.token0), discountedAmount0)
      : undefined
    const liquidityValue1 = discountedAmount1
      ? CurrencyAmount.fromRawAmount(unwrappedToken(position.uncheckedPosition.pool.token1), discountedAmount1)
      : undefined

    const slippageTolerance = new Percent(5, 1000)
    const amount0Min = liquidityValue0
      ? liquidityValue0.multiply(new Percent(1, 1).subtract(slippageTolerance)).quotient
      : undefined
    const amount1Min = liquidityValue1
      ? liquidityValue1.multiply(new Percent(1, 1).subtract(slippageTolerance)).quotient
      : undefined

    return {
      liquidityPercentage,
      liquidityValue0,
      liquidityValue1,
      liquidity,
      amount0Min,
      amount1Min,
    }
  }, [percent, position.uncheckedPosition])

  useEffect(() => {
    if (isSuccess) {
      setPercent(0)
      onClose(false)
    }
  }, [isSuccess])
  return (
    <>
      <SecondaryButton
        disabled={position.liquidity === '0'}
        onClick={() => {
          onClose(true)
        }}
      >
        Remove
      </SecondaryButton>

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
            onClick={() => {
              if (
                data.liquidity &&
                data.liquidityValue0 &&
                data.liquidityValue1 &&
                data.amount0Min &&
                data.amount1Min
              ) {
                onIntegralRemove({
                  tokenId: Number(position.id),
                  liquidity: data.liquidity.toString(),
                  amount0Min: data.amount0Min.toString(),
                  amount1Min: data.amount1Min.toString(),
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
    </>
  )
}
