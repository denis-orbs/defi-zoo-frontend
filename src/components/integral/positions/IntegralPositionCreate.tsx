import { Bound, INITIAL_POOL_FEE } from '@cryptoalgebra/custom-pools-sdk'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Address } from 'viem'

import { Warning } from '@/components/alert'
import Box from '@/components/box'
import { PresetRanges } from '@/components/common/AddLiquidity/components/PresetRange'
import { RangeSelector } from '@/components/common/AddLiquidity/components/RangeSelector'
import LiquidityChartRangeInput from '@/components/common/AddLiquidity/FusionAdd/LiquidityChartRangeInput'
import { IntegralEnterAmounts } from '@/components/common/AddLiquidity/Integral/IntegralEnterAmounts'
import IntegralManualAdd from '@/components/common/AddLiquidity/Integral/IntegralManualAdd'
import Selection from '@/components/selection'
import Spinner from '@/components/spinner'
import { TextHeading } from '@/components/typography'
import { useCurrency, useStableTokens } from '@/hooks/fusion/Tokens'
import { unwrappedSymbol } from '@/lib/utils'
import { PoolState } from '@/state/integral/pools/hooks'
import {
  useActivePreset,
  useDerivedMintInfo,
  useMintActionHandlers,
  useMintState,
  useRangeHopCallbacks,
} from '@/state/integral/pools/mintStore'
import { Presets } from '@/state/integral/pools/presets'

export default function IntegralPositionCreate({
  poolId,
  token0,
  token1,
  deployer,
}: {
  poolId: Address
  token0: Address
  token1: Address
  deployer: Address
}) {
  const { t } = useTranslation()
  const currencyA = useCurrency(token0 ?? undefined)
  const currencyB = useCurrency(token1 ?? undefined)
  const [isReverse, setIsReverse] = useState<boolean>(true)
  const baseCurrency = useMemo(() => (isReverse ? currencyB : currencyA), [isReverse, currencyA, currencyB])
  const quoteCurrency = useMemo(() => (isReverse ? currencyA : currencyB), [isReverse, currencyA, currencyB])
  const [fullRangeWarningShown, setFullRangeWarningShown] = useState<boolean>(true)
  const stableAssets = useStableTokens()
  const activePreset = useActivePreset()
  const mintInfo = useDerivedMintInfo(
    baseCurrency ?? undefined,
    quoteCurrency ?? undefined,
    poolId ?? undefined,
    INITIAL_POOL_FEE,
    baseCurrency ?? undefined,
    undefined,
    deployer,
  )
  const { ticksAtLimit, invertPrice } = mintInfo
  const { onLeftRangeInput, onRightRangeInput, onFieldAInput, onFieldBInput } = useMintActionHandlers(
    mintInfo.noLiquidity,
  )
  const { [Bound.LOWER]: tickLower, [Bound.UPPER]: tickUpper } = useMemo(() => mintInfo.ticks, [mintInfo])

  const { [Bound.LOWER]: priceLower, [Bound.UPPER]: priceUpper } = useMemo(() => mintInfo.pricesAtTicks, [mintInfo])
  const { startPriceTypedValue } = useMintState()
  const { getSetFullRange, getDecrementLower, getIncrementLower, getDecrementUpper, getIncrementUpper } =
    useRangeHopCallbacks(
      baseCurrency ?? undefined,
      quoteCurrency ?? undefined,
      mintInfo?.tickSpacing ?? 0,
      tickLower,
      tickUpper,
      mintInfo.pool,
    )
  const leftPrice = useMemo(
    () => (baseCurrency?.wrapped?.sortsBefore(quoteCurrency?.wrapped) ? priceLower : priceUpper?.invert()),
    [baseCurrency, quoteCurrency, priceLower, priceUpper],
  )

  const rightPrice = useMemo(
    () => (baseCurrency?.wrapped?.sortsBefore(quoteCurrency?.wrapped) ? priceUpper : priceLower?.invert()),
    [baseCurrency, quoteCurrency, priceLower, priceUpper],
  )
  const isStablecoinPair = useMemo(() => {
    const stablecoins = stableAssets.map(token => token.wrapped?.address ?? token.address)
    const baseAddress = baseCurrency?.wrapped?.address ?? (baseCurrency as any)?.address
    const quoteAddress = quoteCurrency?.wrapped?.address ?? (quoteCurrency as any)?.address

    return !!baseAddress && !!quoteAddress && stablecoins.includes(baseAddress) && stablecoins.includes(quoteAddress)
  }, [baseCurrency, quoteCurrency, stableAssets])
  const price = useMemo(() => {
    if (!mintInfo?.price) return

    return mintInfo.invertPrice ? mintInfo.price?.invert()?.toSignificant(5) : mintInfo.price?.toSignificant(5)
  }, [mintInfo])
  const handlePresetRangeSelection = useCallback(
    preset => {
      if (!price) return

      const { actions } = useMintState.getState()
      actions.updateSelectedPreset(preset ? preset.type : null)

      if (preset && preset.type === Presets.FULL) {
        setFullRangeWarningShown(true)
        getSetFullRange()
      } else {
        setFullRangeWarningShown(false)
        onLeftRangeInput(preset ? String(+price * preset.min) : '')
        onRightRangeInput(preset ? String(+price * preset.max) : '')
      }
    },
    [getSetFullRange, onLeftRangeInput, onRightRangeInput, price],
  )
  const feeString = useMemo(() => {
    if (mintInfo?.poolState === PoolState.INVALID || mintInfo?.poolState === PoolState.LOADING) {
      return <Spinner className='h-4 w-4' />
    }

    if (mintInfo?.noLiquidity) {
      return '0.3%'
    }

    return `${parseFloat(((mintInfo?.dynamicFee ?? 0) / 10000).toFixed(3))}%`
  }, [mintInfo])

  const risk = useMemo(() => {
    const upPrice = rightPrice?.toSignificant(5)
    const downPrice = leftPrice?.toSignificant(5)
    if (!upPrice || !downPrice || !price) return

    const upperPercent = 100 - (Number(price) / Number(upPrice)) * 100
    const lowerPercent = Math.abs(100 - (Number(price) / Number(downPrice)) * 100)

    const rangePercent =
      Number(downPrice) > Number(price) && Number(upPrice) > 0
        ? upperPercent - lowerPercent
        : upperPercent + lowerPercent

    if (rangePercent < 7.5) {
      return 5
    }
    if (rangePercent < 15) {
      return (15 - rangePercent) / 7.5 + 4
    }
    if (rangePercent < 30) {
      return (30 - rangePercent) / 15 + 3
    }
    if (rangePercent < 60) {
      return (60 - rangePercent) / 30 + 2
    }
    if (rangePercent < 120) {
      return (120 - rangePercent) / 60 + 1
    }
    return 1
  }, [price, rightPrice, leftPrice])

  const _risk = useMemo(() => {
    const res = []
    const split = risk?.toString().split('.')

    if (!split) return

    for (let i = 0; i < 10; i++) {
      if (i < +split[0]) {
        res.push(100)
      } else if (i === +split[0]) {
        res.push(parseFloat(`0.${split[1]}`) * 100)
      } else {
        res.push(0)
      }
    }

    return res
  }, [risk])
  const currentPrice = useMemo(() => {
    if (!mintInfo?.price) return

    const _price = mintInfo.invertPrice
      ? parseFloat(mintInfo.price?.invert()?.toSignificant(5))
      : parseFloat(mintInfo.price?.toSignificant(5))

    if (Number(_price) <= 0.0001) {
      return '< 0.0001'
    }
    return `${_price}`
  }, [mintInfo])
  const assetSelections = useMemo(
    () => [
      {
        label: unwrappedSymbol(currencyA),
        active: !isReverse,
        onClickHandler: () => {
          setIsReverse(false)
          if (!ticksAtLimit[Bound.LOWER] && !ticksAtLimit[Bound.UPPER]) {
            onLeftRangeInput((invertPrice ? priceLower : priceUpper?.invert())?.toSignificant(6) ?? '')
            onRightRangeInput((invertPrice ? priceUpper : priceLower?.invert())?.toSignificant(6) ?? '')
          }
          onFieldAInput('')
          onFieldBInput('')
        },
      },
      {
        label: unwrappedSymbol(currencyB),
        active: isReverse,
        onClickHandler: () => {
          setIsReverse(true)
          if (!ticksAtLimit[Bound.LOWER] && !ticksAtLimit[Bound.UPPER]) {
            onLeftRangeInput((invertPrice ? priceLower : priceUpper?.invert())?.toSignificant(6) ?? '')
            onRightRangeInput((invertPrice ? priceUpper : priceLower?.invert())?.toSignificant(6) ?? '')
          }
          onFieldAInput('')
          onFieldBInput('')
        },
      },
    ],
    [
      isReverse,
      setIsReverse,
      currencyA,
      currencyB,
      invertPrice,
      onFieldAInput,
      onFieldBInput,
      onLeftRangeInput,
      onRightRangeInput,
      priceLower,
      priceUpper,
      ticksAtLimit,
    ],
  )

  return (
    <div className='grid grid-cols-1 gap-6 lg:grid-cols-3'>
      <div className='lg:col-span-2'>
        <Box className='flex flex-col gap-3 p-4'>
          <PresetRanges
            mintInfo={mintInfo}
            isStablecoinPair={isStablecoinPair}
            activePreset
            handlePresetRangeSelection={handlePresetRangeSelection}
          />
          <div className='flex items-center justify-between'>
            <TextHeading>{t('Price Range')}</TextHeading>
            <Selection data={assetSelections} isSmall />
          </div>
          <RangeSelector
            priceLower={priceLower}
            priceUpper={priceUpper}
            getDecrementLower={getDecrementLower}
            getIncrementLower={getIncrementLower}
            getDecrementUpper={getDecrementUpper}
            getIncrementUpper={getIncrementUpper}
            onLeftRangeInput={onLeftRangeInput}
            onRightRangeInput={onRightRangeInput}
            currencyA={baseCurrency}
            currencyB={quoteCurrency}
            mintInfo={mintInfo}
            disabled={!startPriceTypedValue && !mintInfo.price}
          />
          {activePreset === Presets.FULL && fullRangeWarningShown && (
            <Warning className='text-sm'>{t('Full range position')}</Warning>
          )}
          {mintInfo.outOfRange && <Warning className='text-sm'>{t('Out range warning')}</Warning>}
          {mintInfo.invalidRange && <Warning className='text-sm'>{t('Invalid range warning')}</Warning>}
          {!mintInfo.noLiquidity && (
            <div className='-mb-2 flex items-center justify-center'>
              <TextHeading className='text-sm'>
                {t('Current Price: [price] [symbolA] per [symbolB]', {
                  price: currentPrice,
                  symbolA: unwrappedSymbol(quoteCurrency),
                  symbolB: unwrappedSymbol(baseCurrency),
                })}
              </TextHeading>
            </div>
          )}
          {!mintInfo.noLiquidity && mintInfo.pool && (
            <div className='mt-0'>
              <LiquidityChartRangeInput
                currencyA={baseCurrency ?? undefined}
                currencyB={quoteCurrency ?? undefined}
                feeAmount={mintInfo.dynamicFee}
                ticksAtLimit={mintInfo.ticksAtLimit}
                pool={mintInfo.pool}
                price={price ? parseFloat(price) : undefined}
                priceLower={priceLower}
                priceUpper={priceUpper}
                onLeftRangeInput={onLeftRangeInput}
                onRightRangeInput={onRightRangeInput}
                interactive
              />
            </div>
          )}
          <div className='grid grid-cols-2 gap-4'>
            <div className='flex flex-col justify-center gap-1.5 rounded-md bg-neutral-800 px-4 py-3'>
              <TextHeading className='text-sm'>
                {t('Pool Status', { status: mintInfo.noLiquidity ? t('New pool') : t('Current Pool') })}
              </TextHeading>
              <div className='w-fit rounded-md bg-neutral-700 p-2'>
                <TextHeading className='text-sm'>
                  {feeString} {t('Fee')}
                </TextHeading>
              </div>
            </div>
            <div className='flex flex-col gap-3'>
              <div className='flex items-center justify-between rounded-md bg-neutral-800 px-4 py-2'>
                <TextHeading className='text-sm'>{t('Risk')}</TextHeading>
                {_risk && (
                  <div className='flex items-center gap-2'>
                    {[1, 2, 3, 4, 5].map((_, i) => (
                      <div key={i} className='h-2 w-2 overflow-hidden rounded-full bg-neutral-700'>
                        <div
                          key={`risk-${i}`}
                          className='relative h-2 bg-error-600'
                          style={{ left: `calc(-100% + ${_risk[i]}%)` }}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div className='flex flex-col gap-1.5 rounded-md bg-neutral-800 px-4 py-2'>
                <div className='mt-1 flex items-center justify-between'>
                  <TextHeading className='text-sm'>{t('Profit')}</TextHeading>
                  {_risk && (
                    <div className='flex items-center gap-2'>
                      {[1, 2, 3, 4, 5].map((_, i) => (
                        <div key={i} className='h-2 w-2 overflow-hidden rounded-full bg-neutral-700'>
                          <div
                            key={`risk-${i}`}
                            className='relative h-2 bg-success-600'
                            style={{ left: `calc(-100% + ${_risk[i]}%)` }}
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Box>
      </div>

      <div>
        <Box className='flex flex-col gap-3 p-6'>
          <IntegralEnterAmounts currencyA={baseCurrency} currencyB={quoteCurrency} mintInfo={mintInfo} />
          <IntegralManualAdd mintInfo={mintInfo} />
        </Box>
      </div>
    </div>
  )
}
