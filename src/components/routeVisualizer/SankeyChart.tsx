import * as d3 from 'd3'
import { sankey, sankeyJustify, sankeyLinkHorizontal } from 'd3-sankey'
import React, { useEffect, useRef } from 'react'

interface NodeDatum {
  id: string
  name: string
  index?: number
  x0?: number
  x1?: number
  y0?: number
  y1?: number
  value?: number
}

interface LinkDatum {
  source: string | NodeDatum
  target: string | NodeDatum
  value: number
  color: string
  width?: number
}

interface SankeyChartProps {
  width: number
  height: number
  nodes: NodeDatum[]
  links: LinkDatum[]
}

export function SankeyChart({ width, height, nodes, links }: SankeyChartProps) {
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    if (!svgRef.current || nodes.length === 0 || links.length === 0) return

    d3.select(svgRef.current).selectAll('*').remove()

    const margin = { top: 20, right: 40, bottom: 20, left: 40 }
    const innerWidth = width - margin.left - margin.right
    const innerHeight = height - margin.top - margin.bottom

    const sankeyGenerator = sankey<NodeDatum, LinkDatum>()
      .nodeId(d => d.id)
      .nodeAlign(sankeyJustify)
      .nodeWidth(15)
      .nodePadding(50)
      .extent([
        [margin.left, margin.top],
        [innerWidth, innerHeight],
      ])

    const sankeyData = sankeyGenerator({
      nodes: nodes.map(d => ({ ...d })),
      links: links.map(d => ({ ...d })),
    })

    const svg = d3
      .select(svgRef.current)
      .attr('viewBox', [0, 0, width, height])
      .style('width', '100%')
      .style('height', '100%')

    const defs = svg.append('defs')

    sankeyData.links.forEach((link, i) => {
      const gradient = defs
        .append('linearGradient')
        .attr('id', `gradient-${i}`)
        .attr('gradientUnits', 'userSpaceOnUse')
        .attr('x1', () => (link.source as NodeDatum).x1 || 0)
        .attr('x2', () => (link.target as NodeDatum).x0 || 0)

      gradient.append('stop').attr('offset', '0%').attr('stop-color', links[i].color).attr('stop-opacity', 0.8)

      gradient.append('stop').attr('offset', '100%').attr('stop-color', links[i].color).attr('stop-opacity', 1)
    })

    svg
      .append('g')
      .selectAll('path')
      .data(sankeyData.links)
      .join('path')
      .attr('d', sankeyLinkHorizontal())
      .attr('stroke', (d, i) => `url(#gradient-${i})`)
      .attr('stroke-width', d => Math.max(1, d.width || 0))
      .attr('fill', 'none')
      .attr('opacity', 0.3)
      .style('mix-blend-mode', 'normal')
      .sort((a, b) => (b.width || 0) - (a.width || 0))
      .append('title')
      .text(d => `${(d.source as NodeDatum).name} → ${(d.target as NodeDatum).name}\n${d.value.toLocaleString()}%`)

    const node = svg
      .append('g')
      .selectAll('.node')
      .data(sankeyData.nodes)
      .join('g')
      .attr('class', 'node')
      .attr('transform', d => `translate(${d.x0},${d.y0})`)

    node
      .append('rect')
      .attr('height', d => (d.y1 || 0) - (d.y0 || 0))
      .attr('width', d => (d.x1 || 0) - (d.x0 || 0))
      .attr('fill', '#64748b')
      .attr('rx', 2)
      .append('title')
      .text(d => `${d.name}\n${d.value?.toLocaleString()}%`)

    node
      .append('text')
      .attr('x', d => ((d.x0 || 0) < width / 2 ? 6 + ((d.x1 || 0) - (d.x0 || 0)) : -6))
      .attr('y', d => ((d.y1 || 0) - (d.y0 || 0)) / 2)
      .attr('dy', '0.35em')
      .attr('text-anchor', d => ((d.x0 || 0) < width / 2 ? 'start' : 'end'))
      .attr('fill', '#f1f5f9')
      .style('font-size', '12px')
      .style('font-weight', '500')
      .text(d => d.name)
      .style('pointer-events', 'none')
      .style('text-shadow', '0 1px 2px rgba(0,0,0,0.5)')
  }, [width, height, nodes, links])

  return (
    <svg
      ref={svgRef}
      style={{
        width: '100%',
        height: '100%',
        cursor: 'crosshair',
        zIndex: 5,
        background: 'transparent',
      }}
    />
  )
}
