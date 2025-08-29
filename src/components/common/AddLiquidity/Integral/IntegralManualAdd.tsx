'use client'

import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useAccount, useChainId } from 'wagmi'

import { PrimaryButton } from '@/components/buttons/Button'
import ConnectButton from '@/components/buttons/ConnectButton'
import { NATIVE_CURRENCY } from '@/config'
import { useCurrency } from '@/hooks/fusion/Tokens'
import { useCurrencyBalance } from '@/hooks/fusion/useCurrencyBalances'
import { warnToast } from '@/lib/notify'
import { JSBI, NATIVE_WRAPPED } from '@/lib/sdk'
import { useAlgebraIntegralDeposit } from '@/state/integral/pools/hooks'
import { Field } from '@/stateV1/fusion/actions'
import { useSettings } from '@/stateV1/settings/hooks'

export default function IntegralManualAdd({ mintInfo, isReverse }) {
  const { address: account } = useAccount()
  const { errorMessage } = mintInfo
  const amountA = mintInfo.parsedAmounts[Field.CURRENCY_A]
  const amountB = mintInfo.parsedAmounts[Field.CURRENCY_B]
  const chainId = useChainId()

  const { slippage, deadline } = useSettings()
  const { t } = useTranslation()
  const { mutate: depositIntegral, isPending } = useAlgebraIntegralDeposit()

  const wrappedNativeBalance = useCurrencyBalance(NATIVE_WRAPPED[chainId])
  const nativeCurrency = useCurrency(NATIVE_CURRENCY[chainId]?.symbol)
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

    if (!isReverse) {
      if (isToken0Native && amountA) {
        toWrapTotal = JSBI.add(toWrapTotal, calcWrapNeeded(amountA))
      }
      if (isToken1Native && amountB) {
        toWrapTotal = JSBI.add(toWrapTotal, calcWrapNeeded(amountB))
      }
    } else {
      if (isToken0Native && amountB) {
        toWrapTotal = JSBI.add(toWrapTotal, calcWrapNeeded(amountB))
      }
      if (isToken1Native && amountA) {
        toWrapTotal = JSBI.add(toWrapTotal, calcWrapNeeded(amountA))
      }
    }

    if (JSBI.greaterThan(toWrapTotal, JSBI.BigInt(0))) {
      const finalAmount = (Number(toWrapTotal.toString()) / 10 ** decimals).toString()
      return finalAmount
    }

    return '0'
  }, [
    isReverse,
    amountA,
    amountB,
    isToken0Native,
    isToken1Native,
    wrappedNativeBalance,
    nativeCurrencyBalance,
    chainId,
  ])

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
      amountToWrap,
    })
  }
  const balanceToken0 = useCurrencyBalance(mintInfo.pool?.token0)
  const balanceToken1 = useCurrencyBalance(mintInfo.pool?.token1)

  const hasEnoughBalance = useMemo(() => {
    if (!amountA && !amountB) return false

    let ok = true

    // Token0
    if (!isReverse) {
      if (amountA) {
        if (isToken0Native) {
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
    } else {
      // 🔄 Caso reverse
      if (amountB) {
        if (isToken0Native) {
          const totalAvailable = JSBI.add(
            wrappedNativeBalance?.numerator || JSBI.BigInt(0),
            nativeCurrencyBalance?.numerator || JSBI.BigInt(0),
          )
          if (JSBI.lessThan(totalAvailable, JSBI.BigInt(amountB.numerator.toString()))) {
            ok = false
          }
        } else if (balanceToken0) {
          if (JSBI.lessThan(balanceToken0.numerator, JSBI.BigInt(amountB.numerator.toString()))) {
            ok = false
          }
        }
      }
      if (amountA) {
        if (isToken1Native) {
          const totalAvailable = JSBI.add(
            wrappedNativeBalance?.numerator || JSBI.BigInt(0),
            nativeCurrencyBalance?.numerator || JSBI.BigInt(0),
          )
          if (JSBI.lessThan(totalAvailable, JSBI.BigInt(amountA.numerator.toString()))) {
            ok = false
          }
        } else if (balanceToken1) {
          if (JSBI.lessThan(balanceToken1.numerator, JSBI.BigInt(amountA.numerator.toString()))) {
            ok = false
          }
        }
      }
    }

    return ok
  }, [
    isReverse,
    amountA,
    amountB,
    isToken0Native,
    isToken1Native,
    wrappedNativeBalance,
    nativeCurrencyBalance,
    balanceToken0,
    balanceToken1,
  ])
  if (!account) {
    return <ConnectButton className='w-full' />
  }

  return (
    <PrimaryButton disabled={isPending || !hasEnoughBalance} onClick={onAddLiquidity} className='w-full'>
      {!hasEnoughBalance ? 'Insufficient Balance' : t('Create Position')}
    </PrimaryButton>
  )
}
