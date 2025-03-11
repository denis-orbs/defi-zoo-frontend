import * as d3 from 'd3'
import React, { useEffect, useRef } from 'react'

import { Pool } from '@/state/pools/types'

interface LiquidityData {
  activeLiquidity: number
  price0: number
}

interface LiquidityChartProps {
  currentTick?: number
  min?: number
  max?: number
  liquidityData?: LiquidityData[]
  pool?: Pool
}

// Function to generate mock data if real data is not provided
function generateMockData(minPrice: number, maxPrice: number, currentPriceValue: number) {
  const data = []
  const priceRange = maxPrice - minPrice
  const step = priceRange / 50

  for (let i = 0; i <= 50; i++) {
    const price = minPrice + step * i
    const distanceFromCurrent = Math.abs(price - currentPriceValue) / priceRange

    // Create a more realistic liquidity distribution with higher concentration near current price
    let liquidity = Math.exp(-5 * distanceFromCurrent * distanceFromCurrent) * 100

    // Add some random noise to make it look more realistic
    liquidity *= 0.8 + Math.random() * 0.4

    // Add some spikes at certain points
    if (Math.abs(price - currentPriceValue) < priceRange * 0.1) {
      liquidity *= 1.5
    }

    data.push({
      price,
      liquidity,
    })
  }

  return data
}

export default function LiquidityChart({ currentTick, min, max, liquidityData, pool }: LiquidityChartProps) {
  const chartRef = useRef<SVGSVGElement>(null)
  const currentPrice = currentTick !== undefined ? 1.0001 ** currentTick : undefined

  // Extract data from pool if available
  const token0Symbol = pool?.token0?.symbol || 'TOKEN0'
  const token1Symbol = pool?.token1?.symbol || 'TOKEN1'
  const fee = pool?.fee
  const tickSpacing = pool?.isGamma ? 60 : undefined // Default for Gamma pools, adjust as needed
  const address = pool?.address

  useEffect(() => {
    if (!chartRef.current || min === undefined || max === undefined || currentPrice === undefined) {
      if (chartRef.current) {
        d3.select(chartRef.current).selectAll('*').remove()
      }
      return
    }

    // Clear previous chart
    d3.select(chartRef.current).selectAll('*').remove()

    // Chart dimensions
    const margin = { top: 20, right: 30, bottom: 40, left: 40 }
    const width = chartRef.current.clientWidth - margin.left - margin.right
    const height = chartRef.current.clientHeight - margin.top - margin.bottom

    // Generate data if liquidityData is not provided
    const data = liquidityData || generateMockData(min, max, currentPrice)

    // Create scales
    // Calculate nice round numbers for the x-axis
    const pricePadding = 0.2 // 20% padding
    const minPrice = min * (1 - pricePadding)
    const maxPrice = max * (1 + pricePadding)

    const x = d3.scaleLinear().domain([minPrice, maxPrice]).range([0, width])

    // For y scale, use the actual liquidity values
    const maxLiquidity = d3.max(data, d => ('activeLiquidity' in d ? d.activeLiquidity : d.liquidity)) || 100
    const y = d3
      .scaleLinear()
      .domain([0, maxLiquidity * 1.1])
      .range([height, 0])

    // Create SVG
    const svg = d3.select(chartRef.current).append('g').attr('transform', `translate(${margin.left},${margin.top})`)

    // Add dark background
    // eslint-disable-next-line
    svg.append('rect').attr('x', 0).attr('y', 0).attr('width', width).attr('height', height).attr('fill', '#1a1a1a')

    // Create histogram bins
    const binWidth = (maxPrice - minPrice) / 30 // 30 bins across the range
    const bins = []

    for (let i = 0; i < 30; i++) {
      const binStart = minPrice + i * binWidth
      const binEnd = binStart + binWidth

      // Find data points in this bin
      const pointsInBin = data.filter(d => {
        const price = 'price0' in d ? d.price0 : d.price
        return price >= binStart && price < binEnd
      })

      // Calculate average liquidity in bin
      const avgLiquidity =
        pointsInBin.length > 0
          ? d3.mean(pointsInBin, d => ('activeLiquidity' in d ? d.activeLiquidity : d.liquidity)) || 0
          : 0

      bins.push({
        x0: binStart,
        x1: binEnd,
        liquidity: avgLiquidity,
      })
    }

    // Add histogram bars
    svg
      .selectAll('.bar')
      .data(bins)
      .enter()
      .append('rect')
      .attr('class', 'bar')
      .attr('x', d => x(d.x0))
      .attr('width', d => Math.max(0, x(d.x1) - x(d.x0) - 1))
      .attr('y', d => y(d.liquidity))
      .attr('height', d => height - y(d.liquidity))
      .attr('fill', '#e67e22')

    // Add X axis with nice tick values
    const xAxis = d3
      .axisBottom(x)
      .ticks(7)
      .tickFormat(d => d3.format('.5f')(d as number))

    svg
      .append('g')
      .attr('transform', `translate(0,${height})`)
      .call(xAxis)
      .attr('color', '#aaa')
      .selectAll('text')
      .style('text-anchor', 'middle')
      .attr('fill', '#aaa')

    // Add current price line
    svg
      .append('line')
      .attr('x1', x(currentPrice))
      .attr('x2', x(currentPrice))
      .attr('y1', 0)
      .attr('y2', height)
      .attr('stroke', '#ffffff')
      .attr('stroke-width', 2)

    // Add min range indicator
    const minPct = (((currentPrice - min) / currentPrice) * 100).toFixed(2)
    svg
      .append('rect')
      .attr('x', 0)
      .attr('y', 0)
      .attr('width', 60)
      .attr('height', 24)
      .attr('fill', '#8B4513')
      .attr('rx', 4)

    svg
      .append('text')
      .attr('x', 30)
      .attr('y', 16)
      .attr('text-anchor', 'middle')
      .attr('fill', 'white')
      .attr('font-size', '12px')
      .text(`-${minPct}%`)

    // Add max range indicator
    const maxPct = (((max - currentPrice) / currentPrice) * 100).toFixed(2)
    svg
      .append('rect')
      .attr('x', width - 60)
      .attr('y', 0)
      .attr('width', 60)
      .attr('height', 24)
      .attr('fill', '#8B4513')
      .attr('rx', 4)

    svg
      .append('text')
      .attr('x', width - 30)
      .attr('y', 16)
      .attr('text-anchor', 'middle')
      .attr('fill', 'white')
      .attr('font-size', '12px')
      .text(`+${maxPct}%`)
  }, [currentTick, min, max, currentPrice, liquidityData, fee, tickSpacing, address, token0Symbol, token1Symbol])

  // For price display, we need to show the correct price relationship
  // The sqrtPriceX96 from the pool gives the price of token1 in terms of token0
  // So we need to calculate it properly based on the currentTick
  const displayPrice = currentPrice
    ? // If token0 is the quote currency (like WETH), show token0 per token1
      currentPrice.toFixed(5)
    : undefined

  return (
    <div className='h-64 w-full rounded-lg bg-neutral-900 p-4'>
      <div className='mb-2 text-center text-white'>
        Current Price: {displayPrice} {token0Symbol} per {token1Symbol}
      </div>
      <div className='h-[calc(100%-3.5rem)] w-full'>
        {min === undefined || max === undefined || currentPrice === undefined ? (
          <div className='flex h-full w-full items-center justify-center text-gray-400'>Loading chart data...</div>
        ) : (
          <svg ref={chartRef} width='100%' height='100%' />
        )}
      </div>
      <div className='mt-2 flex justify-between text-xs text-gray-400'>
        <span>{Math.floor(min * 0.8)}</span>
        <span>{Math.floor(currentPrice)}</span>
        <span>{Math.ceil(max * 1.2)}</span>
      </div>
    </div>
  )
}
