'use client'

import { CurrencyAmount, unwrappedToken } from '@cryptoalgebra/custom-pools-sdk'
import React, { useEffect, useMemo, useState } from 'react'
import { Address } from 'viem'
import { useChainId } from 'wagmi'

import TokenAmountRow from '@/app/pools/TokenAmountRow'
import { PrimaryButton } from '@/components/buttons/Button'
import { IntegralEnterAmounts } from '@/components/common/AddLiquidity/Integral/IntegralEnterAmounts'
import Modal from '@/components/modal'
import Selection from '@/components/selection'
import CustomSlider from '@/components/slider'
import CustomTooltip from '@/components/tooltip'
import { formatAmount } from '@/lib/utils'
import PoolTitle from '@/modules/PoolTitle'
import {
  useCollectIntegralFees,
  useIntegralIncreaseLiquidity,
  useIntegralRemoveLiquidity,
} from '@/state/integral/positions/hooks'
import { FormattedIntegralPosition } from '@/state/integral/types'
import { Pool } from '@/state/pools/types'
import { InfoIcon } from '@/svgs'

export default function ManageIntegralPositionModal({
  popup,
  setPopup,
  poolId,
  findPosition,
  pool,
}: {
  popup: boolean
  setPopup: (value: boolean) => void
  poolId: Address
  findPosition: FormattedIntegralPosition
  pool: Pool
}) {
  const [isRemove, setIsRemove] = useState(false)
  const chainId = useChainId()
  const manageSelections = useMemo(
    () => [
      {
        label: 'Add',
        active: !isRemove,
        onClickHandler: () => {
          setIsRemove(false)
        },
      },
      {
        label: 'Remove',
        active: isRemove,
        onClickHandler: () => {
          setIsRemove(true)
        },
      },
    ],
    [isRemove],
  )
  const { mutate: collectIntegralFees, isPending: collectPending } = useCollectIntegralFees()
  const {
    currencyA,
    currencyB,
    mintInfo,
    hasEnoughBalance,
    validationMessage,
    isPending,
    isSuccess,
    increaseLiquidity,
  } = useIntegralIncreaseLiquidity({
    id: Number(findPosition.id),
    position: {
      token0: findPosition.pool.token0.address,
      token1: findPosition.pool.token1.address,
      pool: poolId,
    },
    uncheckedPosition: findPosition.uncheckedPosition,
  })

  const {
    percent,
    setPercent,
    data,
    removeLiquidity,
    isPending: removePending,
    isSuccess: removeSuccess,
  } = useIntegralRemoveLiquidity(findPosition)
  const feesUSD =
    findPosition.fees && findPosition.fees.feesUSD && findPosition.fees.feesUSD.length > 0
      ? findPosition.fees.feesUSD[0] + findPosition.fees.feesUSD[1]
      : 0
  useEffect(() => {
    if (isSuccess || removeSuccess) {
      setPopup(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSuccess, removeSuccess])
  return (
    <Modal
      isOpen={popup}
      title='Manage Position'
      closeModal={() => {
        setPopup(false)
      }}
      zIndex={50}
      isIntl={false}
      background='bg-neutral-900'
    >
      <div className='inline-flex w-full flex-col gap-5 p-3 lg:px-6'>
        <div className='flex items-center justify-between rounded-lg bg-neutral-800'>
          <PoolTitle strategy={pool} />
          <div className='flex items-center pr-3'>
            <PrimaryButton
              className='w-full'
              disabled={feesUSD === 0 || collectPending}
              onClick={() => {
                collectIntegralFees({
                  poolId: findPosition.pool.address,
                  tokenId: Number(findPosition.id),
                  recipient: findPosition.owner,
                  chainId,
                  amount0: findPosition.fees?.feesRaw[0].toExact(),
                  amount1: findPosition.fees?.feesRaw[1].toExact(),
                  amountUSD: feesUSD.toString(),
                })
              }}
            >
              <span className='text-xs'>Collect Fees(${formatAmount(feesUSD, false, 2)})</span>
              <InfoIcon
                className='size-4 stroke-white'
                data-tooltip-id={`collect-fees-${findPosition.pool?.address}`}
              />
              <CustomTooltip id={`collect-fees-${findPosition.pool?.address}`}>
                <div className='flex flex-col gap-1'>
                  <TokenAmountRow
                    logoURI={findPosition.pool?.token0?.logoURI}
                    symbol={findPosition.pool?.token0?.symbol}
                    amount={findPosition.fees?.feesRaw[0].toExact()}
                  />
                  <TokenAmountRow
                    logoURI={findPosition.pool?.token1?.logoURI}
                    symbol={findPosition.pool?.token1?.symbol}
                    amount={findPosition.fees?.feesRaw[1].toExact()}
                  />
                </div>
              </CustomTooltip>
            </PrimaryButton>
          </div>
        </div>
        <Selection data={manageSelections} isFull />
      </div>
      {isRemove ? (
        <div className='flex flex-col gap-5 p-3 lg:px-6'>
          <CustomSlider percent={percent} onPercentChange={setPercent} />
          <div className='mb-6'>
            <p className='mb-3 text-sm font-medium text-neutral-400'>Token Amounts</p>
            <div className='space-y-2'>
              <div className='flex justify-between'>
                <span>{findPosition.pool.token0.symbol}</span>
                <span>{formatAmount(data.liquidityValue0?.toSignificant(24), false, 6)}</span>
              </div>
              <div className='flex justify-between'>
                <span>{findPosition.pool.token1.symbol}</span>
                <span>{formatAmount(data.liquidityValue1?.toSignificant(24), false, 6)}</span>
              </div>
            </div>
            {data.amount0Min && data.amount1Min && (
              <div className='mt-3 rounded-lg bg-neutral-800 p-3'>
                <p className='mb-2 text-xs text-neutral-400'>Minimum amounts (with 0.5% slippage tolerance):</p>
                <div className='space-y-1 text-xs'>
                  <div className='flex justify-between'>
                    <span>{findPosition.pool.token0.symbol} Min:</span>
                    <span>
                      {formatAmount(
                        CurrencyAmount.fromRawAmount(
                          unwrappedToken(findPosition.uncheckedPosition.pool.token0),
                          data.amount0Min,
                        ).toSignificant(24),
                        false,
                        6,
                      )}
                    </span>
                  </div>
                  <div className='flex justify-between'>
                    <span>{findPosition.pool.token1.symbol} Min:</span>
                    <span>
                      {formatAmount(
                        CurrencyAmount.fromRawAmount(
                          unwrappedToken(findPosition.uncheckedPosition.pool.token1),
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
              removePending ||
              !data.amount0Min ||
              !data.amount1Min ||
              !data.liquidity ||
              data.liquidity.toString() === '0' ||
              findPosition.liquidity === '0'
            }
            onClick={removeLiquidity}
          >
            Remove Liquidity
          </PrimaryButton>
        </div>
      ) : (
        <div className='flex flex-col gap-5 p-3 lg:px-6'>
          <IntegralEnterAmounts currencyA={currencyA} currencyB={currencyB} mintInfo={mintInfo} />
          <PrimaryButton className='w-full' disabled={isPending || !hasEnoughBalance} onClick={increaseLiquidity}>
            {validationMessage || 'Increase Liquidity'}
          </PrimaryButton>
        </div>
      )}
    </Modal>
  )
}
