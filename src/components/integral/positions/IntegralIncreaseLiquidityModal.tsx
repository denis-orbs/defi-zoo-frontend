'use client'

import { INITIAL_POOL_FEE, Percent, Position } from '@cryptoalgebra/custom-pools-sdk'
import React, { useEffect, useMemo, useState } from 'react'
import { Address } from 'viem'
import { useChainId } from 'wagmi'

import { EmphasisButton, PrimaryButton } from '@/components/buttons/Button'
import { IntegralEnterAmounts } from '@/components/common/AddLiquidity/Integral/IntegralEnterAmounts'
import Modal, { ModalBody } from '@/components/modal'
import { NATIVE_CURRENCY } from '@/config'
import { useCurrency as useCurrencyFusion } from '@/hooks/fusion/Tokens'
import { useCurrencyBalance } from '@/hooks/fusion/useCurrencyBalances'
import { useCurrency } from '@/hooks/integral/useCurrency'
import { JSBI, NATIVE_WRAPPED } from '@/lib/sdk'
import { useDerivedMintInfo } from '@/state/integral/pools/mintStore'
import { useIncreaseLiquidityIntegral } from '@/state/integral/positions/hooks'
import { Field } from '@/stateV1/fusion/actions'
import { useSettings } from '@/stateV1/settings/hooks'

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
  const amountA = mintInfo.parsedAmounts?.[Field.CURRENCY_A]
  const amountB = mintInfo.parsedAmounts?.[Field.CURRENCY_B]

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

  const wrappedNativeBalance = useCurrencyBalance(NATIVE_WRAPPED[chainId])
  const nativeCurrency = useCurrencyFusion(NATIVE_CURRENCY[chainId]?.symbol)
  const nativeCurrencyBalance = useCurrencyBalance(nativeCurrency)
  const isToken0Native =
    mintInfo.pool?.token0?.isNative ||
    mintInfo.pool?.token0?.address?.toLowerCase() === NATIVE_WRAPPED[chainId]?.address?.toLowerCase()
  const isToken1Native =
    mintInfo.pool?.token1?.isNative ||
    mintInfo.pool?.token1?.address?.toLowerCase() === NATIVE_WRAPPED[chainId]?.address?.toLowerCase()

  const amountToWrap = useMemo(() => {
    if (!wrappedNativeBalance || !nativeCurrencyBalance) return '0'

    let toWrapTotal = JSBI.BigInt(0)
    let wrappedAvailable = wrappedNativeBalance.numerator
    const decimals = NATIVE_CURRENCY[chainId]?.decimals || 18

    const calcWrapNeeded = (requested: any) => {
      const requestedWei = JSBI.BigInt(requested.numerator.toString())
      if (JSBI.lessThanOrEqual(requestedWei, wrappedAvailable)) {
        wrappedAvailable = JSBI.subtract(wrappedAvailable, requestedWei)
        return JSBI.BigInt(0)
      }
      const deficit = JSBI.subtract(requestedWei, wrappedAvailable)
      wrappedAvailable = JSBI.BigInt(0)
      if (JSBI.greaterThan(deficit, nativeCurrencyBalance.numerator)) {
        return nativeCurrencyBalance.numerator
      }
      return deficit
    }

    if (isToken0Native && amountA) toWrapTotal = JSBI.add(toWrapTotal, calcWrapNeeded(amountA))
    if (isToken1Native && amountB) toWrapTotal = JSBI.add(toWrapTotal, calcWrapNeeded(amountB))

    if (JSBI.greaterThan(toWrapTotal, JSBI.BigInt(0))) {
      const finalAmount = (Number(toWrapTotal.toString()) / 10 ** decimals).toString()
      return finalAmount
    }

    return '0'
  }, [amountA, amountB, isToken0Native, isToken1Native, wrappedNativeBalance, nativeCurrencyBalance, chainId])

  const balanceToken0 = useCurrencyBalance(currencyA)
  const balanceToken1 = useCurrencyBalance(currencyB)

  // 📌 Check sufficient balance
  const hasEnoughBalance = useMemo(() => {
    if (!amountA && !amountB) return false

    let ok = true

    // Token0
    if (amountA) {
      if (isToken0Native) {
        // si es nativo: wrapped + native deben cubrir amountA
        const totalAvailable = JSBI.add(
          wrappedNativeBalance?.numerator || JSBI.BigInt(0),
          nativeCurrencyBalance?.numerator || JSBI.BigInt(0),
        )
        if (JSBI.lessThan(totalAvailable, JSBI.BigInt(amountA.numerator.toString()))) {
          ok = false
        }
      } else if (balanceToken0) {
        if (JSBI.lessThan(balanceToken0.numerator, JSBI.BigInt(amountA.numerator.toString()))) {
          ok = false
        }
      }
    }

    // Token1
    if (amountB) {
      if (isToken1Native) {
        const totalAvailable = JSBI.add(
          wrappedNativeBalance?.numerator || JSBI.BigInt(0),
          nativeCurrencyBalance?.numerator || JSBI.BigInt(0),
        )
        if (JSBI.lessThan(totalAvailable, JSBI.BigInt(amountB.numerator.toString()))) {
          ok = false
        }
      } else if (balanceToken1) {
        if (JSBI.lessThan(balanceToken1.numerator, JSBI.BigInt(amountB.numerator.toString()))) {
          ok = false
        }
      }
    }

    return ok
  }, [
    amountA,
    amountB,
    isToken0Native,
    isToken1Native,
    wrappedNativeBalance,
    nativeCurrencyBalance,
    balanceToken0,
    balanceToken1,
  ])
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
          <PrimaryButton
            className='w-full'
            disabled={isPending || !hasEnoughBalance}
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
                amountToWrap,
              })
            }}
          >
            {!hasEnoughBalance ? 'Insufficient Balance' : 'Increase Liquidity'}
          </PrimaryButton>
        </ModalBody>
      </Modal>
    </>
  )
}
