import dayjs from 'dayjs'
import { createChart } from 'lightweight-charts'
import { darken } from 'polished'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { useProject } from '@/context/ProjectProvider'
import { formatAmount } from '@/lib/utils'
import { useLocaleSettings } from '@/stateV1/settings/hooks'

import Skeleton from '../skeleton'

function LineChart({ data, setHoverValue, setHoverDate, numberFormat }) {
  const chartRef = useRef(null)
  const [chartCreated, setChart] = useState()
  const { locale } = useLocaleSettings()
  const { currentColors } = useProject()

  const transformedData = useMemo(() => {
    if (data) {
      return data.map(({ time, value }) => ({
        time: time.getTime(),
        value,
      }))
    }
    return []
  }, [data])

  useEffect(() => {
    if (!chartRef?.current || !transformedData || transformedData.length === 0) return

    const chart = createChart(chartRef?.current, {
      layout: {
        background: { color: 'transparent' },
        // textColor: '#747778',
        textColor: currentColors.primary['600'],
      },
      autoSize: true,
      handleScale: false,
      handleScroll: false,
      rightPriceScale: {
        scaleMargins: {
          top: 0.1,
          bottom: 0.1,
        },
        borderVisible: false,
      },
      timeScale: {
        visible: true,
        borderVisible: false,
        secondsVisible: false,
        tickMarkFormatter: unixTime => dayjs(unixTime).format('MMM D'),
      },
      grid: {
        horzLines: {
          visible: false,
        },
        vertLines: {
          visible: false,
        },
      },
      crosshair: {
        horzLine: {
          visible: false,
          labelVisible: false,
        },
        mode: 1,
        vertLine: {
          visible: true,
          labelVisible: false,
          style: 3,
          width: 1,
          color: currentColors.error['100'],
        },
      },
    })

    chart.applyOptions({
      localization: {
        priceFormatter: priceValue => `${numberFormat ? '' : '$'}${formatAmount(priceValue, true, 3, !numberFormat)}`,
      },
    })

    const newSeries = chart.addAreaSeries({
      lineWidth: 2,
      lineColor: currentColors.primary['500'],
      topColor: darken(0.01, currentColors.primary['600']),
      bottomColor: currentColors.neutral['900'],
      priceFormat: {
        type: numberFormat ? 'volume' : 'price',
        precision: 4,
        minMove: numberFormat ? 1 : 0.0001,
      },
      autoscaleInfoProvider: original => {
        const res = original()
        const allZero = transformedData.every(val => val.value === 0)
        // When all data are zero then set default range to 0 - 10
        if (allZero) {
          res.priceRange.minValue = 0
          res.priceRange.maxValue = 10
        }
        return res
      },
    })
    setChart(chart)
    newSeries.setData(transformedData)

    chart.timeScale().fitContent()

    chart.subscribeCrosshairMove(param => {
      if (newSeries && param) {
        const timestamp = param.time
        if (!timestamp) return
        const now = new Date(timestamp)
        const time = `${now.toLocaleString(locale, {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: 'numeric',
          minute: '2-digit',
          timeZone: 'UTC',
        })} (UTC)`
        const parsed = param.seriesData.get(newSeries)?.value ?? 0
        if (setHoverValue) setHoverValue(parsed)
        if (setHoverDate) setHoverDate(time)
      } else {
        if (setHoverValue) setHoverValue(undefined)
        if (setHoverDate) setHoverDate(undefined)
      }
    })

    return () => {
      chart.remove()
    }
  }, [transformedData, setHoverValue, setHoverDate, locale, numberFormat, currentColors])

  const handleMouseLeave = useCallback(() => {
    if (setHoverValue) setHoverValue(undefined)
    if (setHoverDate) setHoverDate(undefined)
  }, [setHoverValue, setHoverDate])

  return (
    <>
      {!chartCreated && <Skeleton />}
      <div className='flex h-full flex-1' onMouseLeave={handleMouseLeave}>
        <div className='max-w-full flex-1' ref={chartRef} />
      </div>
    </>
  )
}

export default LineChart
