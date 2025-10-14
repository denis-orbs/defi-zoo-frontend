'use client'

import { useCallback, useEffect, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useDispatch } from 'react-redux'
import { formatUnits, zeroAddress } from 'viem'
import { useAccount, useChainId } from 'wagmi'
import { readContract } from 'wagmi/actions'

import { PrimaryButton, SecondaryButton } from '@/components/buttons/Button'
import ConnectButton from '@/components/buttons/ConnectButton'
import { Paragraph, TextHeading } from '@/components/typography'
import { NATIVE_CURRENCY } from '@/config'
import { FusionRangeType } from '@/constant'
import { gammaHypervisorAbi } from '@/constant/abi/fusion'
import { useCurrency } from '@/hooks/fusion/Tokens'
import { useCurrencyBalance } from '@/hooks/fusion/useCurrencyBalances'
import { warnToast } from '@/lib/notify'
import { JSBI, NATIVE_WRAPPED } from '@/lib/sdk'
import { cn, formatAmount, unwrappedSymbol } from '@/lib/utils'
import { wagmiConfig } from '@/lib/wagmi'
import PoolTitle from '@/modules/PoolTitle'
import { useClipAddAndStake, useClipDeposit, useClipPoolRange } from '@/state/clip/hooks'
import { useGammaAddAndStake, useGammaDeposit, useGammaPoolRange } from '@/state/gamma/hooks'
import { useSteerAddAndStake, useSteerDeposit, useSteerPoolRange } from '@/state/steer/hooks'
import { Field, updateSelectedPreset } from '@/stateV1/fusion/actions'
import { useV3DerivedMintInfo, useV3MintActionHandlers } from '@/stateV1/fusion/hooks'

import { EnterAmounts } from './containers/EnterAmounts'

const feeAmount = 3000

// TODO: Remove
export const fetchGammaInfo = async (chainId, strategy) => {
  const values = await readContract(wagmiConfig, [
    {
      address: strategy.address,
      abi: gammaHypervisorAbi,
      functionName: 'baseLower',
      args: [],
      chainId,
    },
    {
      address: strategy.address,
      abi: gammaHypervisorAbi,
      functionName: 'baseUpper',
      args: [],
      chainId,
    },
    {
      address: strategy.address,
      abi: gammaHypervisorAbi,
      functionName: 'currentTick',
      args: [],
      chainId,
    },
  ])
  const lowerValue = 1.0001 ** Number(values[0] - values[2])
  const upperValue = 1.0001 ** Number(values[1] - values[2])
  return {
    type: strategy.title,
    title: strategy.title,
    address: strategy.address,
    min: lowerValue,
    max: upperValue,
  }
}

export default function GammaAdd({ strategy, isModal, isAdd }) {
  const baseCurrency = useCurrency(strategy.token0.address)
  const quoteCurrency = useCurrency(strategy.token1.address)
  const { address: account } = useAccount()
  const chainId = useChainId()
  const mintInfo = useV3DerivedMintInfo(baseCurrency, quoteCurrency, feeAmount, baseCurrency, undefined)
  const { onChangePresetRange, onLeftRangeInput, onRightRangeInput, onChangeLiquidityRangeType } =
    useV3MintActionHandlers(mintInfo.noLiquidity)
  const { errorMessage } = mintInfo
  const amountA = mintInfo.parsedAmounts[Field.CURRENCY_A]
  const amountB = mintInfo.parsedAmounts[Field.CURRENCY_B]
  const wrappedNativeBalance = useCurrencyBalance(NATIVE_WRAPPED[chainId])
  const dispatch = useDispatch()
  const { t } = useTranslation()

  // ============= Strategy Type Detection =============
  const isClipStrategy = strategy?.title?.includes('Clip')
  const isSteerStrategy = strategy?.title?.includes('Steer')

  // ============= Strategy-Specific Hooks =============
  // Gamma hooks
  const { mutate: onGammaAdd, isPending: pendingGamma } = useGammaDeposit()
  const { mutate: onGammaAddAndStake, isPending: pendingGammaStake } = useGammaAddAndStake()

  // Clip hooks
  const { mutate: onClipAdd, isPending: pendingClip } = useClipDeposit()
  const { mutate: onClipAddAndStake, isPending: pendingClipStake } = useClipAddAndStake()

  // Steer hooks
  const { mutate: onSteerAdd, isPending: pendingSteer } = useSteerDeposit()
  const { mutate: onSteerAddAndStake, isPending: pendingSteerStake } = useSteerAddAndStake()

  // Combined strategy values
  const strategyAdd = useMemo(() => {
    if (isClipStrategy) return onClipAdd
    if (isSteerStrategy) return onSteerAdd
    return onGammaAdd
  }, [isClipStrategy, isSteerStrategy, onClipAdd, onSteerAdd, onGammaAdd])

  const strategyAddAndStake = useMemo(() => {
    if (isClipStrategy) return onClipAddAndStake
    if (isSteerStrategy) return onSteerAddAndStake
    return onGammaAddAndStake
  }, [isClipStrategy, isSteerStrategy, onClipAddAndStake, onSteerAddAndStake, onGammaAddAndStake])

  const pending = useMemo(() => {
    if (isClipStrategy) return pendingClip
    if (isSteerStrategy) return pendingSteer
    return pendingGamma
  }, [isClipStrategy, isSteerStrategy, pendingClip, pendingSteer, pendingGamma])

  const pendingStake = useMemo(() => {
    if (isClipStrategy) return pendingClipStake
    if (isSteerStrategy) return pendingSteerStake
    return pendingGammaStake
  }, [isClipStrategy, isSteerStrategy, pendingClipStake, pendingSteerStake, pendingGammaStake])

  // Range data
  const { data: gammaRange } = useGammaPoolRange(strategy)
  const { data: clipRange } = useClipPoolRange(strategy)
  const { data: steerRange } = useSteerPoolRange(strategy)
  const preset = useMemo(() => {
    if (isClipStrategy) return clipRange
    if (isSteerStrategy) return steerRange
    return gammaRange
  }, [isClipStrategy, isSteerStrategy, clipRange, steerRange, gammaRange])

  const price = useMemo(() => {
    if (!mintInfo.price) return

    return mintInfo.invertPrice ? mintInfo.price.invert().toSignificant(5) : mintInfo.price.toSignificant(5)
  }, [mintInfo])

  const amountToWrap = useMemo(() => {
    if (!baseCurrency || !quoteCurrency || !amountA || !amountB) return

    if (
      baseCurrency.isNative ||
      baseCurrency.wrapped.address.toLowerCase() === NATIVE_WRAPPED[chainId].address.toLowerCase()
    ) {
      if (wrappedNativeBalance && JSBI.greaterThan(amountA.numerator, wrappedNativeBalance.numerator)) {
        const toWrap = JSBI.subtract(amountA.numerator, wrappedNativeBalance.numerator)
        // eslint-disable-next-line no-undef
        return formatUnits(BigInt(toWrap.toString()), NATIVE_CURRENCY[chainId].decimals)
      }
    } else if (
      quoteCurrency.isNative ||
      quoteCurrency.wrapped.address.toLowerCase() === NATIVE_WRAPPED[chainId].address.toLowerCase()
    ) {
      if (wrappedNativeBalance && JSBI.greaterThan(amountB.numerator, wrappedNativeBalance.numerator)) {
        const toWrap = JSBI.subtract(amountB.numerator, wrappedNativeBalance.numerator)
        // eslint-disable-next-line no-undef
        return formatUnits(BigInt(toWrap.toString()), NATIVE_CURRENCY[chainId].decimals)
      }
    }
  }, [amountA, amountB, baseCurrency, quoteCurrency, wrappedNativeBalance, chainId])

  const onAddLiquidity = useCallback(() => {
    if (errorMessage) {
      warnToast(errorMessage, 'warn')
      return
    }

    strategyAdd({
      pool: strategy,
      amount0: amountA.toExact(),
      amount1: amountB.toExact(),
      amountToWrap: amountToWrap?.toString(),
    })
  }, [errorMessage, strategy, amountToWrap, amountA, amountB, strategyAdd])

  const onAddLiquidityAndStake = useCallback(() => {
    if (errorMessage) {
      warnToast(errorMessage, 'warn')
      return
    }
    strategyAddAndStake({
      pool: strategy,
      amount0: amountA.toExact(),
      amount1: amountB.toExact(),
      amountToWrap: amountToWrap?.toString(),
    })
  }, [errorMessage, amountToWrap, strategyAddAndStake, amountA, amountB, strategy])

  useEffect(() => {
    if (!price) return

    dispatch(updateSelectedPreset({ preset: preset ? preset.type : null }))

    onLeftRangeInput(preset ? String(+price * preset.min) : '')
    onRightRangeInput(preset ? String(+price * preset.max) : '')
    onChangePresetRange(preset)

    onChangeLiquidityRangeType(FusionRangeType.GAMMA_RANGE)
  }, [preset, dispatch, onChangePresetRange, onLeftRangeInput, onRightRangeInput, onChangeLiquidityRangeType, price])

  return (
    <>
      <div className={cn('inline-flex w-full flex-col gap-5', isModal && 'p-3 lg:px-6')}>
        <div className='flex flex-col gap-5'>
          {isAdd && strategy && <PoolTitle strategy={strategy} />}
          <div className='flex flex-col'>
            <EnterAmounts currencyA={baseCurrency} currencyB={quoteCurrency} mintInfo={mintInfo} />
            <div className='mt-5 flex flex-col gap-4'>
              <TextHeading className='text-lg'>{t('Reserve Info')}</TextHeading>
              <div className='flex flex-col gap-3'>
                <div className='flex items-center justify-between'>
                  <Paragraph className='font-medium'>
                    {unwrappedSymbol(strategy.token0)} {t('Amount')}
                  </Paragraph>
                  <Paragraph>{formatAmount(strategy.token0.reserve)}</Paragraph>
                </div>
                <div className='flex items-center justify-between'>
                  <Paragraph className='font-medium'>
                    {unwrappedSymbol(strategy.token1)} {t('Amount')}
                  </Paragraph>
                  <Paragraph>{formatAmount(strategy.token1.reserve)}</Paragraph>
                </div>
              </div>
            </div>
            <div className='mt-4 flex flex-col gap-4 border-t border-neutral-700 pt-4'>
              <TextHeading className='text-lg'>{t('My Info')}</TextHeading>
              <div className='flex flex-col gap-3'>
                <div className='flex items-center justify-between'>
                  <Paragraph className='font-medium'>{t('Pooled Liquidity')}</Paragraph>
                  <Paragraph>{formatAmount(strategy.account?.totalLp)} LP</Paragraph>
                </div>
                <div className='flex items-center justify-between'>
                  <Paragraph className='font-medium'>{t('Staked Liquidity')}</Paragraph>
                  <Paragraph>{formatAmount(strategy.account?.gaugeBalance)} LP</Paragraph>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div
        className={cn('mt-auto flex w-full flex-col items-center gap-4 pt-5 lg:flex-row', isModal && 'px-3 lg:px-6')}
      >
        {account ? (
          <>
            <SecondaryButton
              disabled={pending || errorMessage}
              onClick={() => {
                onAddLiquidity()
              }}
              className='w-full'
            >
              {errorMessage || t('Add Liquidity')}
            </SecondaryButton>
            {strategy && strategy.gauge.address !== zeroAddress && (
              <PrimaryButton
                disabled={pendingStake || errorMessage}
                onClick={() => {
                  onAddLiquidityAndStake()
                }}
                className='w-full'
              >
                {t('Add Liquidity & Stake')}
              </PrimaryButton>
            )}
          </>
        ) : (
          <ConnectButton className='w-full' />
        )}
      </div>
    </>
  )
}
