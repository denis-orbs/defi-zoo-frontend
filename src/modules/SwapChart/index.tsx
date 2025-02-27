'use client'

import { useQuery } from '@tanstack/react-query'
import { gql } from 'graphql-request'
import { memo, useMemo, useState } from 'react'
import { useChainId } from 'wagmi'

import { GreenBadge, RedBadge } from '@/components/badges/Badge'
import Box from '@/components/box'
import IconGroup from '@/components/icongroup'
import Skeleton from '@/components/skeleton'
import { Paragraph, TextHeading } from '@/components/typography'
import { WRAPPED_NATIVE } from '@/config/tokens'
import { fusionClient, v1Client } from '@/lib/graphql'
import { formatAmount } from '@/lib/utils'
import TokenChart from '@/modules/SwapChart/TokenChart'
import { Asset } from '@/state/assets'
import { useLocaleSettings } from '@/stateV1/settings/hooks'

const MIN_VALUE_DISPLAYED = 0.001

export const getTimeWindowChange = lineChartData => {
  if (lineChartData.length > 0) {
    const firstValue = lineChartData.find(({ value }) => !!value && value > 0)?.value ?? 0
    const lastValue = lineChartData[lineChartData.length - 1].value
    const changeValue = lastValue - firstValue

    return {
      changeValue:
        changeValue > 0 ? Math.max(changeValue, MIN_VALUE_DISPLAYED) : Math.min(changeValue, MIN_VALUE_DISPLAYED * -1),
      changePercentage: ((changeValue / firstValue) * 100).toFixed(2),
      isChangePositive: changeValue >= 0,
    }
  }

  return {
    changeValue: 0,
    changePercentage: 0,
    isChangePositive: true,
  }
}

// Update TIME_PERIODS to remove 1Y
const TIME_PERIODS = {
  '24H': 24 * 60 * 60,
  '1W': 7 * 24 * 60 * 60,
  '1M': 30 * 24 * 60 * 60,
  '3M': 3 * 30 * 24 * 60 * 60,
} as const

type TimePeriod = keyof typeof TIME_PERIODS

// Hourly data for 24H view
const HOUR_DATAS = gql`
  query tokenHourCharts($address: String!, $startTime: Int!, $skip: Int!) {
    tokenHourDatas(
      first: 24
      skip: $skip
      where: { token: $address, periodStartUnix_gte: $startTime }
      orderBy: periodStartUnix
      orderDirection: desc
    ) {
      periodStartUnix
      priceUSD
    }
  }
`

// Daily data for 1W, 1M, 3M views
const DAY_DATAS = gql`
  query tokenDayCharts($address: String!, $startTime: Int!, $skip: Int!) {
    tokenDayDatas(
      first: 90 # Enough for 3M view
      skip: $skip
      where: { token: $address, date_gte: $startTime }
      orderBy: date
      orderDirection: desc
    ) {
      date
      priceUSD
    }
  }
`

async function fetchTokenData(chainId: number, address: string, period: TimePeriod) {
  try {
    const startTime = Math.floor(Date.now() / 1000) - TIME_PERIODS[period]
    const fetchWithTimeout = async (client: any, query: any, variables: any) => {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 3000)

      try {
        const data = await client.request(query, variables)
        clearTimeout(timeoutId)
        return data
      } catch (e) {
        clearTimeout(timeoutId)
        throw e
      }
    }

    // For 24H period, use hourly data
    if (period === '24H') {
      try {
        const hourlyData = await fetchWithTimeout(fusionClient[chainId], HOUR_DATAS, {
          address,
          startTime,
          skip: 0,
        })

        if (hourlyData?.tokenHourDatas?.length > 0) {
          return hourlyData.tokenHourDatas
            .map((item: any) => ({
              date: Number(item.periodStartUnix),
              price: parseFloat(item.priceUSD),
            }))
            .sort((a, b) => a.date - b.date)
        }

        // Try v1 if fusion fails
        const v1HourlyData = await fetchWithTimeout(v1Client[chainId], HOUR_DATAS, {
          address,
          startTime,
          skip: 0,
        })

        if (v1HourlyData?.tokenHourDatas?.length > 0) {
          return v1HourlyData.tokenHourDatas
            .map((item: any) => ({
              date: Number(item.periodStartUnix),
              price: parseFloat(item.priceUSD),
            }))
            .sort((a, b) => a.date - b.date)
        }
      } catch (error) {
        console.error('Failed to fetch hourly data:', error)
        return []
      }
    }

    // For 1W and 1M, use daily data
    try {
      // Try fusion first
      const fusionData = await fetchWithTimeout(fusionClient[chainId], DAY_DATAS, {
        address,
        startTime,
        skip: 0,
      }).catch(() => ({ tokenDayDatas: [] }))

      // If fusion has data, use it
      if (fusionData?.tokenDayDatas?.length > 0) {
        const processedData = fusionData.tokenDayDatas
          .map(item => ({
            date: Number(item.date),
            price: parseFloat(item.priceUSD),
          }))
          .filter(item => item.date >= startTime)
          .sort((a, b) => a.date - b.date)

        return processedData
      }

      // If fusion has no data, try v1
      const v1Data = await fetchWithTimeout(v1Client[chainId], DAY_DATAS, {
        address,
        startTime,
        skip: 0,
      }).catch(() => ({ tokenDayDatas: [] }))

      const processedV1Data = v1Data.tokenDayDatas
        .map(item => ({
          date: Number(item.date),
          price: parseFloat(item.priceUSD),
        }))
        .filter(item => item.date >= startTime)
        .sort((a, b) => a.date - b.date)

      return processedV1Data
    } catch (error) {
      console.error('Failed to fetch daily data:', error)
      return []
    }
  } catch (error) {
    console.error('Failed to fetch token data:', error)
    return []
  }
}

function Chart({ assetIn, assetOut }: { assetIn: Asset; assetOut: Asset }) {
  const chainId = useChainId()
  const { locale } = useLocaleSettings()
  const [hoverValue, setHoverValue] = useState<number>()
  const [hoverDate, setHoverDate] = useState<string>()
  const [selectedPeriod, setSelectedPeriod] = useState<TimePeriod>('24H')

  const fromAsset = assetIn?.isNative ? WRAPPED_NATIVE[chainId]?.address : assetIn?.address
  const toAsset = assetOut?.isNative ? WRAPPED_NATIVE[chainId]?.address : assetOut?.address

  const {
    data: chartData,
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: ['swap/chart', fromAsset, toAsset, selectedPeriod],
    queryFn: async () => {
      const [inTokenData, outTokenData] = await Promise.all([
        fetchTokenData(chainId, fromAsset, selectedPeriod),
        fetchTokenData(chainId, toAsset, selectedPeriod),
      ])

      const allDates = new Set([...inTokenData.map(item => item.date), ...outTokenData.map(item => item.date)])

      const priceRatios = Array.from(allDates)
        .map(date => {
          const inPrice = inTokenData.find(d => d.date === date)?.price || 0
          const outPrice = outTokenData.find(d => d.date === date)?.price || 0

          if (inPrice && outPrice) {
            return {
              date,
              value: inPrice / outPrice,
            }
          }
          return null
        })
        .filter(Boolean) // Remove null values
        .filter(item => item.value !== 0) // Remove zero values
        .sort((a, b) => a.date - b.date)

      return priceRatios
    },
    enabled: Boolean(fromAsset && toAsset),
    refetchInterval: false,
  })

  const hasNoChartData = useMemo(
    () => !isLoading && !isFetching && fromAsset && toAsset && selectedPeriod && (!chartData || chartData.length === 0),
    [isLoading, isFetching, fromAsset, toAsset, selectedPeriod, chartData],
  )

  const valueToDisplay = useMemo(() => {
    if (hoverValue) return hoverValue
    if (!hasNoChartData && chartData?.length > 0) return chartData[chartData.length - 1]?.value
    if (hasNoChartData && assetIn?.price && assetOut?.price) return assetIn.price / assetOut.price
    return null
  }, [chartData, hoverValue, hasNoChartData, assetIn?.price, assetOut?.price])

  const { changePercentage, isChangePositive } = useMemo(() => getTimeWindowChange(chartData || []), [chartData])

  const currentDate = useMemo(() => {
    if (!hoverDate) {
      return new Date().toLocaleString(locale, {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      })
    }
    return null
  }, [hoverDate, locale])

  const filteredChartData = useMemo(() => {
    if (!chartData) return []

    // First filter out leading zero values
    const nonZeroData = chartData.filter(item => item.value !== 0)

    // Then apply the time period filter
    const cutoffTimestamp = Math.floor(Date.now() / 1000) - TIME_PERIODS[selectedPeriod]
    return nonZeroData.filter(item => item.date >= cutoffTimestamp)
  }, [chartData, selectedPeriod])

  return (
    <Box className='h-full w-full'>
      <div className='flex flex-col items-start gap-2 lg:flex-row lg:justify-between'>
        <div className='flex flex-col gap-1'>
          {assetIn && assetOut ? (
            <div className='flex items-center gap-2'>
              <IconGroup
                className='-space-x-1.5'
                classNames={{
                  image: 'outline-[2px] w-6 h-6',
                }}
                logo1={assetOut.logoURI}
                logo2={assetIn.logoURI}
              />
              <TextHeading className='text-xl'>
                {assetIn.symbol}/{assetOut.symbol}
              </TextHeading>
            </div>
          ) : (
            <Skeleton className='h-[28px] w-[150px]' />
          )}

          {valueToDisplay ? (
            <div className='flex items-center gap-2'>
              <TextHeading className='text-xl'>{formatAmount(valueToDisplay, false, 5)}</TextHeading>
              {!hasNoChartData &&
                chartData?.length > 0 &&
                (isChangePositive ? (
                  <GreenBadge>{changePercentage}%</GreenBadge>
                ) : (
                  <RedBadge>{changePercentage}%</RedBadge>
                ))}
            </div>
          ) : (
            <Skeleton className='h-[28px] w-[150px]' />
          )}
          <Paragraph className='text-sm'>{hoverDate || currentDate}</Paragraph>
        </div>

        <div className='flex gap-2'>
          {Object.keys(TIME_PERIODS).map(period => (
            <button
              type='button'
              key={period}
              onClick={() => setSelectedPeriod(period as TimePeriod)}
              className={`rounded-md px-3 py-1 text-sm ${
                selectedPeriod === period
                  ? 'bg-primary-500 text-buttonText'
                  : 'bg-neutral-800 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700'
              }`}
            >
              {period}
            </button>
          ))}
        </div>
      </div>

      <div className='mt-2 flex h-[250px] w-full items-center justify-center'>
        {!isLoading &&
        !isFetching &&
        fromAsset &&
        toAsset &&
        selectedPeriod &&
        (!chartData || chartData.length === 0) ? (
          <TextHeading className='text-neutral-500'>No chart data available for this pair</TextHeading>
        ) : (
          <TokenChart
            data={filteredChartData}
            locale={locale}
            setHoverValue={setHoverValue}
            setHoverDate={setHoverDate}
            period={selectedPeriod}
            isLoading={isLoading}
          />
        )}
      </div>
    </Box>
  )
}

export default memo(Chart)
