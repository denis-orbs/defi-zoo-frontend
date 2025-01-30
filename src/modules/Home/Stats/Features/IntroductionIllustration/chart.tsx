'use client'

import * as d3 from 'd3'
import { useEffect, useRef } from 'react'

import { useProject } from '@/context/ProjectProvider'

// Generate some sample data (we can replace this with real data later)
const generateData = (points = 50) => {
  const data = []
  let lastValue = 50

  for (let i = 0; i < points; i++) {
    // Create some random but smooth variations
    const change = Math.random() * 10 - 5
    lastValue = Math.max(20, Math.min(80, lastValue + change))

    data.push({
      x: i,
      y: lastValue,
    })
  }
  return data
}

export function AreaGraph() {
  const svgRef = useRef(null)
  const { currentColors } = useProject()

  useEffect(() => {
    if (!svgRef.current) return

    // Clear any existing SVG content
    d3.select(svgRef.current).selectAll('*').remove()

    // Generate data
    const data = generateData()

    // Get container dimensions
    const container = svgRef.current
    const width = container.clientWidth
    const height = container.clientHeight

    // Create scales
    const xScale = d3
      .scaleLinear()
      .domain([0, data.length - 1])
      .range([0, width])

    const yScale = d3.scaleLinear().domain([0, 100]).range([height, 0])

    // Create area generator
    const areaGenerator = d3
      .area()
      .x(d => xScale(d.x))
      .y0(height)
      .y1(d => yScale(d.y))
      .curve(d3.curveMonotoneX)

    // Create line generator for the stroke
    const lineGenerator = d3
      .line()
      .x(d => xScale(d.x))
      .y(d => yScale(d.y))
      .curve(d3.curveMonotoneX)

    // Create SVG
    const svg = d3.select(svgRef.current).attr('width', width).attr('height', height)

    // Create gradient
    const gradient = svg
      .append('defs')
      .append('linearGradient')
      .attr('id', 'areaGradient')
      .attr('x1', '0%')
      .attr('y1', '0%')
      .attr('x2', '0%')
      .attr('y2', '100%')

    gradient
      .append('stop')
      .attr('offset', '0%')
      .attr('stop-color', currentColors.primary[500])
      .attr('stop-opacity', 0.4)

    gradient
      .append('stop')
      .attr('offset', '100%')
      .attr('stop-color', currentColors.primary[500])
      .attr('stop-opacity', 0)

    // Add the area
    svg
      .append('path')
      .datum(data)
      .attr('class', 'area')
      .attr('d', areaGenerator)
      .attr('fill', 'url(#areaGradient)')
      .attr('opacity', 0)
      .transition()
      .duration(2000)
      .attr('opacity', 1)

    // First create the path without animations
    const path = svg
      .append('path')
      .datum(data)
      .attr('class', 'line')
      .attr('fill', 'none')
      .attr('stroke', currentColors.primary[500])
      .attr('stroke-width', 2)
      .attr('d', lineGenerator)
      .attr('opacity', 0)

    // Get the path length
    const pathLength = path.node().getTotalLength()

    // Then apply the animations
    path
      .attr('stroke-dasharray', `${pathLength} ${pathLength}`)
      .attr('stroke-dashoffset', pathLength)
      .transition()
      .duration(2000)
      .attr('stroke-dashoffset', 0)
      .attr('opacity', 1)
  }, [currentColors])

  return <svg ref={svgRef} style={{ width: '100%', height: '100%' }} preserveAspectRatio='none' />
}
