import {
  ADDRESS_ZERO,
  Currency,
  CurrencyAmount,
  INITIAL_POOL_FEE,
  Pool,
  Price,
  TickMath,
  Token,
} from '@cryptoalgebra/custom-pools-sdk'
import JSBI from 'jsbi'
import { useEffect, useMemo, useState } from 'react'
import { maxUint128 } from 'viem'

import Skeleton from '@/components/skeleton'
import { useMintState } from '@/state/integral/pools/mintStore'
import { Presets } from '@/state/integral/pools/presets'
import { useInfoTickData } from '@/state/integral/pools/usePoolTickData'

import { Chart } from './chart'

interface LiquidityChartProps {
  currencyA: Currency | undefined
  currencyB: Currency | undefined
  pool: Pool | null | undefined
  currentPrice: number | undefined
  priceLower: Price<Token, Token> | undefined
  priceUpper: Price<Token, Token> | undefined
  isModal?: boolean
}

function LiquidityChartLoader() {
  return (
    <div className='flex h-[250px] w-full items-end gap-4'>
      <Skeleton className='bg-card-dark h-[120px] w-[40px]' />
      <Skeleton className='bg-card-dark h-[130px] w-[40px]' />
      <Skeleton className='bg-card-dark h-[160px] w-[40px]' />
      <Skeleton className='bg-card-dark h-[130px] w-[40px]' />
      <Skeleton className='bg-card-dark h-[120px] w-[40px]' />
      <Skeleton className='bg-card-dark h-[160px] w-[40px]' />
      <Skeleton className='bg-card-dark h-[200px] w-[40px]' />
      <Skeleton className='bg-card-dark h-[140px] w-[40px]' />
      <Skeleton className='bg-card-dark h-[130px] w-[40px]' />
      <Skeleton className='bg-card-dark h-[120px] w-[40px]' />
      <Skeleton className='bg-card-dark h-[140px] w-[40px]' />
      <Skeleton className='bg-card-dark h-[120px] w-[40px]' />
      <Skeleton className='bg-card-dark h-[190px] w-[40px]' />
    </div>
  )
}

function LiquidityChart({
  currencyA,
  currencyB,
  pool,
  currentPrice,
  priceLower,
  priceUpper,
  isModal = false,
}: LiquidityChartProps) {
  const { preset } = useMintState()

  const [processedData, setProcessedData] = useState<any>(null)
  const [isLoadingTickResults, setIsLoadingTickResults] = useState(true)

  const [zoom, setZoom] = useState(50)

  const {
    fetchTicksSurroundingPrice: { ticksResult, fetchTicksSurroundingPrice, ticksLoading },
  } = useInfoTickData()

  useEffect(() => {
    if (!pool) return
    fetchTicksSurroundingPrice(pool)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pool])

  useEffect(() => {
    if (!ticksResult || !ticksResult.ticksProcessed) return

    async function processTicks() {
      if (!ticksResult) return

      const _data = await Promise.all(
        ticksResult.ticksProcessed.map(async (t, i) => {
          const active = t.tickIdx === ticksResult.activeTickIdx
          const sqrtPriceX96 = TickMath.getSqrtRatioAtTick(t.tickIdx)
          const mockTicks = [
            {
              index: Number(t.tickIdx) - Number(ticksResult.tickSpacing),
              liquidityGross: t.liquidityGross.toString(),
              liquidityNet: (t.liquidityNet * -1n).toString(),
            },
            {
              index: t.tickIdx,
              liquidityGross: t.liquidityGross.toString(),
              liquidityNet: t.liquidityNet.toString(),
            },
          ]
          // eslint-disable-next-line no-shadow
          const pool =
            currencyA && currencyB
              ? new Pool(
                  currencyA.wrapped,
                  currencyB.wrapped,
                  INITIAL_POOL_FEE,
                  sqrtPriceX96,
                  ADDRESS_ZERO,
                  t.liquidityActive.toString(),
                  t.tickIdx,
                  ticksResult.tickSpacing,
                  mockTicks,
                )
              : undefined

          const nextSqrtX96 = ticksResult.ticksProcessed[i - 1]
            ? TickMath.getSqrtRatioAtTick(ticksResult.ticksProcessed[i - 1].tickIdx)
            : undefined

          const maxAmountToken0 = currencyA
            ? CurrencyAmount.fromRawAmount(currencyA.wrapped, maxUint128.toString())
            : undefined

          const outputRes0 =
            pool && maxAmountToken0 && nextSqrtX96 && JSBI.greaterThan(nextSqrtX96, pool.sqrtRatioX96)
              ? await pool.getOutputAmount(maxAmountToken0, nextSqrtX96)
              : undefined

          const token1Amount = outputRes0?.[0] as CurrencyAmount<Token> | undefined

          const amount0 = token1Amount ? parseFloat(token1Amount.toExact()) * parseFloat(t.price1) : 0
          const amount1 = token1Amount ? parseFloat(token1Amount.toExact()) : 0

          return {
            index: i,
            isCurrent: active,
            activeLiquidity: parseFloat(t.liquidityActive.toString()),
            price0: t.price0,
            price1: t.price1,
            tvlToken0: amount0,
            tvlToken1: amount1,
          }
        }),
      )
      setProcessedData(_data)
      setIsLoadingTickResults(false)
    }
    setIsLoadingTickResults(true)
    processTicks()
  }, [ticksResult, currencyA, currencyB])

  useEffect(() => {
    if (preset === null) return
    switch (preset) {
      case Presets.FULL:
        setZoom(isModal ? 15 : 10)
        break
      case Presets.NORMAL:
        setZoom(isModal ? 37 : 25)
        break
      case Presets.RISK:
        setZoom(isModal ? 45 : 30)
        break
      case Presets.SAFE:
        setZoom(isModal ? 22 : 15)
        break
      case Presets.STABLE:
        setZoom(isModal ? 60 : 40)
        break
      default:
        setZoom(isModal ? 15 : 10)
        break
    }
  }, [preset, isModal])

  const formattedData = useMemo(() => {
    if (!processedData) return undefined
    if (processedData && processedData.length === 0) return undefined

    const middle = Math.round(processedData.length / 2)
    const chunkLength = Math.round(processedData.length / zoom)

    const slicedData = processedData.slice(middle - chunkLength, middle + chunkLength)

    return slicedData.reverse()
  }, [processedData, zoom])

  const isSorted = Boolean(currencyA && currencyB && currencyA?.wrapped.sortsBefore(currencyB?.wrapped))

  const leftPrice = useMemo(
    () => (isSorted ? priceLower?.toSignificant(18) : priceUpper?.invert().toSignificant(18)),
    [isSorted, priceLower, priceUpper],
  )

  const rightPrice = useMemo(
    () => (isSorted ? priceUpper?.toSignificant(18) : priceLower?.invert().toSignificant(18)),
    [isSorted, priceLower, priceUpper],
  )

  const isLoading = isLoadingTickResults || ticksLoading
  return (
    <div className='flex h-full w-full'>
      {formattedData && !isLoading ? (
        <Chart
          formattedData={formattedData}
          leftPrice={leftPrice}
          rightPrice={rightPrice}
          currentPrice={currentPrice}
          isSorted={isSorted}
          zoom={zoom}
          currencyA={currencyA}
          currencyB={currencyB}
        />
      ) : (
        <LiquidityChartLoader />
      )}
    </div>
  )
}

export default LiquidityChart
