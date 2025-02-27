'use client'

import * as d3 from 'd3'
import { useCallback, useEffect, useRef } from 'react'

import Skeleton from '@/components/skeleton'
import { useProject } from '@/context/ProjectProvider'

interface ChartData {
  date: number
  value: number
}

interface TokenChartProps {
  data: ChartData[]
  locale: string
  setHoverValue: (value: number | undefined) => void
  setHoverDate: (date: string | undefined) => void
  period: '24H' | '1W' | '1M' | '3M'
  isLoading?: boolean
}

export default function TokenChart({
  data,
  locale,
  setHoverValue,
  setHoverDate,
  period,
  isLoading = false,
}: TokenChartProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const { currentColors } = useProject()
  const hasData = data && data.length > 0

  const formatDate = useCallback(
    (timestamp: number) => {
      const date = new Date(timestamp * 1000)
      switch (period) {
        case '24H':
          return d3.timeFormat('%H:00')(new Date(timestamp * 1000))
        case '1W':
          return d3.timeFormat('%a')(date)
        case '1M':
          return d3.timeFormat('%b %d')(date)
        case '3M':
          return d3.timeFormat('%b %d')(date)
        default:
          return d3.timeFormat('%b %d')(date)
      }
    },
    [period],
  )

  const margin = { top: 20, right: 20, bottom: 30, left: 0 }

  useEffect(() => {
    if (!hasData || !svgRef.current) return

    // Clear existing chart
    d3.select(svgRef.current).selectAll('*').remove()

    const container = svgRef.current.parentElement
    if (!container) return

    const svg = d3
      .select(svgRef.current)
      .attr('width', '100%')
      .attr('height', '100%')
      .style('background', 'transparent')

    // Add subtle glow filter
    const defs = svg.append('defs')

    const filter = defs
      .append('filter')
      .attr('id', 'glow')
      .attr('height', '200%')
      .attr('width', '200%')
      .attr('x', '-50%')
      .attr('y', '-50%')

    filter.append('feGaussianBlur').attr('stdDeviation', '1').attr('result', 'coloredBlur')

    const feMerge = filter.append('feMerge')
    feMerge.append('feMergeNode').attr('in', 'coloredBlur')
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic')

    // Create gradient
    const gradient = defs
      .append('linearGradient')
      .attr('id', 'area-gradient')
      .attr('x1', '0')
      .attr('y1', '0')
      .attr('x2', '0')
      .attr('y2', '1')

    gradient
      .append('stop')
      .attr('offset', '0%')
      .attr('stop-color', currentColors.primary['500'])
      .attr('stop-opacity', 0.2)

    gradient
      .append('stop')
      .attr('offset', '100%')
      .attr('stop-color', currentColors.primary['500'])
      .attr('stop-opacity', 0)

    const width = container.clientWidth - margin.left - margin.right
    const height = container.clientHeight - margin.top - margin.bottom

    const x = d3
      .scaleTime()
      .domain(d3.extent(data, d => d.date * 1000) as [number, number])
      .range([0, width])

    // Adjust y scale domain to bring the highest point closer to the top
    const yMin = d3.min(data, d => d.value) as number
    const yMax = d3.max(data, d => d.value) as number
    const yPadding = (yMax - yMin) * 0.05 // 5% padding instead of previous larger padding

    const y = d3
      .scaleLinear()
      .domain([yMin * 0.99, yMax + yPadding])
      .range([height, 0])

    const area = d3
      .area<ChartData>()
      .x(d => x(d.date * 1000))
      .y0(height)
      .y1(d => y(d.value))
      .curve(d3.curveMonotoneX)

    const line = d3
      .line<ChartData>()
      .x(d => x(d.date * 1000))
      .y(d => y(d.value))
      .curve(d3.curveMonotoneX)

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`)

    // Add area with gradient
    g.append('path').datum(data).attr('fill', 'url(#area-gradient)').attr('d', area)

    // Add line with subtle glow
    g.append('path')
      .datum(data)
      .attr('fill', 'none')
      .attr('stroke', currentColors.primary['500'])
      .attr('stroke-width', 2)
      .attr('filter', 'url(#glow)')
      .attr('d', line)

    // Add x-axis with fewer ticks for 24H view
    g.append('g')
      .attr('transform', `translate(0,${height})`)
      .call(
        d3
          .axisBottom(x)
          .ticks(period === '24H' ? 6 : 6)
          .tickFormat(d => formatDate(d.valueOf() / 1000)),
      )
      .call(axis => axis.select('.domain').remove())
      .call(axis => axis.selectAll('.tick line').remove())
      .call(axis =>
        axis
          .selectAll('.tick text')
          .attr('fill', currentColors.neutral['500'])
          .style('font-size', '12px')
          .style('font-family', 'Inter, sans-serif'),
      )

    // Remove y-axis completely as per reference

    // Add hover functionality
    const focus = g.append('g').attr('class', 'focus').style('display', 'none')

    focus
      .append('circle')
      .attr('r', 3)
      .attr('fill', currentColors.primary['500'])
      .attr('stroke', 'white')
      .attr('stroke-width', 1)

    const overlay = g
      .append('rect')
      .attr('class', 'overlay')
      .attr('fill', 'none')
      .attr('pointer-events', 'all')
      .attr('width', width)
      .attr('height', height)

    function mousemove(event: MouseEvent) {
      const bisect = d3.bisector((d: ChartData) => d.date).left
      const x0 = x.invert(d3.pointer(event)[0]).valueOf() / 1000
      const i = bisect(data, x0, 1)

      // Guard against array bounds
      if (i === 0 || i >= data.length) return

      const d0 = data[i - 1]
      const d1 = data[i]

      // Make sure both points exist
      if (!d0 || !d1) return

      const d = x0 - d0.date > d1.date - x0 ? d1 : d0

      focus.attr('transform', `translate(${x(d.date * 1000)},${y(d.value)})`)
      focus
        .select('.x-hover-line')
        .attr('y2', height - y(d.value))
        .attr('x1', 0)
        .attr('x2', 0)
      focus
        .select('.y-hover-line')
        .attr('x2', -x(d.date * 1000))
        .attr('y1', 0)
        .attr('y2', 0)

      const timestamp = d.date * 1000
      const now = new Date(timestamp)
      const timeFormat: Intl.DateTimeFormatOptions =
        period === '24H'
          ? { hour: 'numeric' as const, timeZone: 'UTC' }
          : {
              year: 'numeric' as const,
              month: 'short' as const,
              day: 'numeric' as const,
              hour: 'numeric' as const,
              minute: '2-digit' as const,
              timeZone: 'UTC',
            }

      const time =
        period === '24H'
          ? `${now.toLocaleString(locale, timeFormat)}:00 (UTC)`
          : `${now.toLocaleString(locale, timeFormat)} (UTC)`

      setHoverValue(d.value)
      setHoverDate(time)
    }

    overlay
      .on('mouseover', () => focus.style('display', null))
      .on('mouseout', () => {
        focus.style('display', 'none')
        setHoverValue(undefined)
        setHoverDate(undefined)
      })
      .on('mousemove', mousemove)
  }, [
    data,
    currentColors,
    formatDate,
    locale,
    period,
    setHoverDate,
    setHoverValue,
    hasData,
    margin.bottom,
    margin.left,
    margin.right,
    margin.top,
  ])

  return (
    <div className='relative h-full w-full bg-neutral-900' style={{ height: '250px' }}>
      {(!hasData || isLoading) && (
        <div className='absolute inset-0 flex items-center justify-center'>
          <Skeleton className='absolute inset-0 h-full w-full' />
        </div>
      )}
      {hasData && (
        <svg
          ref={svgRef}
          className='h-full w-full'
          style={{
            width: '100%',
            height: '100%',
            opacity: isLoading ? 0 : 1,
          }}
        />
      )}
    </div>
  )
}
