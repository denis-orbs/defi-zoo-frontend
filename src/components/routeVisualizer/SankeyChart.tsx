import * as d3 from 'd3'
import { sankey, sankeyJustify } from 'd3-sankey'
import React, { useEffect, useMemo, useRef } from 'react'

import { useProject } from '@/context/ProjectProvider'

interface NodeDatum {
  id: string
  name: string
  logo: string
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
  const { currentColors } = useProject()

  // Create a memoized key that only changes when the data actually changes
  const dataKey = useMemo(() => JSON.stringify({ nodes, links }), [nodes, links])

  useEffect(() => {
    if (!svgRef.current || nodes.length === 0 || links.length === 0) return

    d3.select(svgRef.current).selectAll('*').remove()

    const margin = { top: 0, right: 40, bottom: 0, left: 60 }
    const innerWidth = width - margin.left - margin.right
    const innerHeight = height - margin.top - margin.bottom

    const svg = d3
      .select(svgRef.current)
      .attr('viewBox', `0 0 ${width} ${height}`)
      .style('width', '100%')
      .style('height', '100%')

    // Calculate minimum node width based on text size
    const nodeWidthText = svg
      .append('text')
      .style('visibility', 'hidden')
      .style('font-size', '12px')
      .style('font-weight', '600')

    const maxTextWidth = d3.max(nodes, node => {
      nodeWidthText.text(node.name)
      return nodeWidthText.node()?.getBBox().width || 0
    })

    nodeWidthText.remove()

    // Add minimal padding for icon and text
    const nodeWidth = Math.max(maxTextWidth + 12, 24) // Reduced horizontal padding, minimum width for icon + padding

    // Cap the maximum height of flows
    const MAX_FLOW_HEIGHT = 5 // Maximum height in pixels
    const maxValue = d3.max(links, d => d.value) || 1
    const scaledLinks = links.map(link => ({
      ...link,
      value: (link.value / maxValue) * MAX_FLOW_HEIGHT,
    }))

    const sankeyGenerator = sankey<NodeDatum, LinkDatum>()
      .nodeId(d => d.id)
      .nodeAlign(sankeyJustify)
      .nodeWidth(nodeWidth)
      .nodePadding(60)
      .extent([
        [margin.left, margin.top],
        [innerWidth, innerHeight],
      ])

    // Calculate the layout with scaled values
    const sankeyData = sankeyGenerator({
      nodes: nodes.map(d => ({ ...d })),
      links: scaledLinks,
    })

    // Force all links to have a small height
    sankeyData.links.forEach(link => {
      if (typeof link.source === 'object' && typeof link.target === 'object') {
        const sourceCenter = (link.source.y0! + link.source.y1!) / 2
        link.y0 = sourceCenter - MAX_FLOW_HEIGHT / 2
        link.y1 = sourceCenter + MAX_FLOW_HEIGHT / 2
        link.width = MAX_FLOW_HEIGHT
      }
    })

    // Force node heights to be compact
    sankeyData.nodes.forEach(node => {
      // Calculate the exact height we want for the node
      const desiredHeight = 44 // Icon (20px) + padding (12px top/bottom) + text (12px)

      // Get the vertical center position
      const center = height / 2

      // Set the node boundaries to be centered with our desired height
      node.y0 = center - desiredHeight / 2
      node.y1 = center + desiredHeight / 2
    })

    // Recalculate the layout with adjusted heights
    sankeyGenerator(sankeyData)

    // Draw the links with curved paths and particles
    const linkGroup = svg
      .append('g')
      .selectAll('.link-group')
      .data(sankeyData.links)
      .join('g')
      .attr('class', 'link-group')

    // Base paths (static background)
    linkGroup
      .append('path')
      .attr('d', d => {
        if (typeof d.source === 'object' && typeof d.target === 'object') {
          const sourceX = d.source.x1
          const targetX = d.target.x0
          const sourceY = (d.source.y0! + d.source.y1!) / 2
          const targetY = (d.target.y0! + d.target.y1!) / 2

          return `M${sourceX},${sourceY}
                  C${(sourceX + targetX) / 2},${sourceY}
                   ${(sourceX + targetX) / 2},${targetY}
                   ${targetX},${targetY}`
        }
        return ''
      })
      .attr('stroke', d => d.color)
      .attr('stroke-width', MAX_FLOW_HEIGHT)
      .attr('fill', 'none')
      .attr('opacity', 0.15)

    // Function declarations at root level of effect
    function createParticleAnimation(
      particleElement: d3.Selection<SVGCircleElement, unknown, null, undefined>,
      pathElement: d3.Selection<SVGPathElement, unknown, null, undefined>,
    ) {
      const pathLength = pathElement.node()!.getTotalLength()

      particleElement
        .style('opacity', 1)
        .attr(
          'transform',
          `translate(${pathElement.node()!.getPointAtLength(0).x},${pathElement.node()!.getPointAtLength(0).y})`,
        )
        .transition()
        .duration(3000)
        .ease(d3.easeLinear)
        .attrTween('transform', () => t => {
          const point = pathElement.node()!.getPointAtLength(t * pathLength)
          return `translate(${point.x},${point.y})`
        })
        .style('opacity', t => {
          if (t < 0.1) return t * 10
          if (t > 0.9) return (1 - t) * 10
          return 1
        })
        .on('end', () => {
          setTimeout(() => createParticleAnimation(particleElement, pathElement), Math.random() * 1000)
        })
    }

    // When creating particles:
    linkGroup.each(function createParticlePath(d) {
      if (typeof d.source !== 'object' || typeof d.target !== 'object') return

      const sourceX = d.source.x1
      const targetX = d.target.x0
      const sourceY = (d.source.y0! + d.source.y1!) / 2
      const targetY = (d.target.y0! + d.target.y1!) / 2

      const pathData = `M${sourceX},${sourceY}
                       C${(sourceX + targetX) / 2},${sourceY}
                        ${(sourceX + targetX) / 2},${targetY}
                        ${targetX},${targetY}`

      const pathElement = d3.select(this).append('path').attr('d', pathData).style('display', 'none')

      // Create multiple particles for each path
      const numParticles = 3
      for (let i = 0; i < numParticles; i++) {
        const particleElement = d3
          .select(this)
          .append('circle')
          .attr('r', MAX_FLOW_HEIGHT / 2)
          .attr('fill', currentColors.primary[400])
          .attr('filter', 'url(#glow)')
          .style('opacity', 0)

        // Start animation with staggered delay
        setTimeout(() => createParticleAnimation(particleElement, pathElement), i * 1000 + Math.random() * 1000)
      }
    })

    // Draw nodes with animations
    const node = svg
      .append('g')
      .selectAll('.node')
      .data(sankeyData.nodes)
      .join('g')
      .attr('class', 'node')
      .attr('transform', d => {
        // Use the Sankey-calculated y position for multiple paths
        const yPos = ((d.y0 || 0) + (d.y1 || 0)) / 2
        return `translate(${d.x0},${yPos})`
      })

    // Node rectangles with fixed height
    node
      .append('rect')
      .attr('height', 46) // Reduced height: icon (20px) + gap (8px) + text (12px) + padding (4px)
      .attr('width', d => (d.x1 || 0) - (d.x0 || 0))
      .attr('fill', currentColors.neutral[800])
      .attr('rx', 12)
      .attr('ry', 12)
      .attr('y', -22) // Half of new height to center

    // Node content group
    const nodeGroup = node.append('g').attr('transform', d => {
      const x = ((d.x1 ?? 0) - (d.x0 ?? 0)) / 2
      return `translate(${x},0)`
    })

    // Token icons
    nodeGroup
      .append('image')
      .attr('href', d => d.logo)
      .attr('width', 20)
      .attr('height', 20)
      .attr('x', -10)
      .attr('y', -18) // Keep same spacing from text

    // Token labels
    nodeGroup
      .append('text')
      .attr('x', 0)
      .attr('y', 18) // Keep same spacing from icon
      .attr('text-anchor', 'middle')
      .attr('fill', currentColors.neutral[200])
      .style('font-size', '12px')
      .style('font-weight', '600')
      .text(d => d.name)
      .style('pointer-events', 'none')

    // Adjust node heights to fit content
    sankeyData.nodes.forEach(currentNode => {
      const nodeTextMeasure = svg
        .append('text')
        .style('font-size', '12px')
        .style('font-weight', '600')
        .text(currentNode.name)

      const textBBox = nodeTextMeasure.node()?.getBBox()
      nodeTextMeasure.remove()

      const contentHeight = 20 + (textBBox?.height || 0) + 8 + 16

      const center = ((currentNode.y0 || 0) + (currentNode.y1 || 0)) / 2
      currentNode.y0 = center - contentHeight / 2
      currentNode.y1 = center + contentHeight / 2
    })
  }, [width, height, dataKey, currentColors, nodes, links])

  return (
    <svg
      ref={svgRef}
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        cursor: 'crosshair',
        zIndex: 5,
        background: 'transparent',
      }}
      preserveAspectRatio='xMidYMid meet'
    />
  )
}
