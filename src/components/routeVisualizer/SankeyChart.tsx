import * as d3 from 'd3'
import { sankey, sankeyJustify, sankeyLinkHorizontal } from 'd3-sankey'
import React, { useEffect, useRef } from 'react'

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
  console.log('links', links, 'nodes', nodes)
  const svgRef = useRef<SVGSVGElement>(null)
  const { currentColors } = useProject()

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
      .style('font-size', '14px')
      .style('font-weight', '600')

    const maxTextWidth = d3.max(nodes, node => {
      nodeWidthText.text(node.name)
      return nodeWidthText.node()?.getBBox().width || 0
    })

    nodeWidthText.remove()

    // Add padding for icon and spacing
    const nodeWidth = Math.max(maxTextWidth + 20, 40) // minimum width of 40px

    const sankeyGenerator = sankey<NodeDatum, LinkDatum>()
      .nodeId(d => d.id)
      .nodeAlign(sankeyJustify)
      .nodeWidth(nodeWidth)
      .nodePadding(50)
      .extent([
        [margin.left, margin.top],
        [innerWidth, innerHeight],
      ])

    // First calculate the initial layout
    const sankeyData = sankeyGenerator({
      nodes: nodes.map(d => ({ ...d })),
      links: links.map(d => ({ ...d })),
    })

    // Adjust node heights to be slightly larger than paths
    sankeyData.nodes.forEach(node => {
      // Find all connected links
      const connectedLinks = sankeyData.links.filter(link => link.source === node || link.target === node)

      // Get the current node height
      const currentHeight = (node.y1 || 0) - (node.y0 || 0)

      // Calculate the maximum link width
      const maxLinkWidth = Math.max(...connectedLinks.map(link => link.width || 0))

      // Calculate minimum height needed for text and icon
      const nodeTextMeasure = svg.append('text').style('font-size', '14px').style('font-weight', '600').text(node.name)

      const textBBox = nodeTextMeasure.node()?.getBBox()
      nodeTextMeasure.remove()

      // Icon height (24px) + padding (12px) + text height + padding between icon and text (12px)
      const minContentHeight = 24 + 12 + (textBBox?.height || 0) + 12

      // Make node height the maximum of: content height, current height, or path width * 1.1
      const desiredHeight = Math.max(minContentHeight, currentHeight, maxLinkWidth * 1.1)

      // Adjust the node height while keeping it centered
      const center = ((node.y0 || 0) + (node.y1 || 0)) / 2
      node.y0 = center - desiredHeight / 2
      node.y1 = center + desiredHeight / 2
    })

    // Recalculate the layout with adjusted heights
    sankeyGenerator(sankeyData)

    // Add gradient and animation definitions
    const defs = svg.append('defs')

    // Draw the links with curved paths and animation
    console.log('Drawing links:', sankeyData.links)

    const linkGroup = svg
      .append('g')
      .selectAll('.link-group')
      .data(sankeyData.links)
      .join('g')
      .attr('class', 'link-group')

    console.log('Link groups created:', linkGroup.size())

    // Base paths
    const basePaths = linkGroup
      .append('path')
      .attr('d', sankeyLinkHorizontal())
      .attr('stroke', d => d.color)
      .attr('stroke-width', d => {
        console.log('Base path width:', d.width)
        return Math.max(2, d.width || 0)
      })
      .attr('fill', 'none')
      .attr('opacity', 0.3)

    console.log('Base paths created:', basePaths.size())

    // Animated pulse paths
    const pulsePaths = linkGroup
      .append('path')
      .attr('d', sankeyLinkHorizontal())
      .attr('stroke', 'url(#pulseGradient)')
      .attr('stroke-width', d => {
        console.log('Pulse path width:', d.width)
        return Math.max(2, d.width || 0)
      })
      .attr('fill', 'none')
      .attr('opacity', 1)

    console.log('Pulse paths created:', pulsePaths.size())

    // Remove any existing animations and recreate them
    defs.selectAll('animate').remove()

    // Create gradient for the pulse effect
    const gradient = defs.append('linearGradient').attr('id', 'pulseGradient').attr('x1', '0%').attr('x2', '100%')

    gradient.append('stop').attr('offset', '0%').attr('stop-color', 'transparent')

    gradient
      .append('stop')
      .attr('offset', '50%')
      .attr('stop-color', currentColors.primary[600])
      .attr('stop-opacity', '0.3')

    gradient.append('stop').attr('offset', '100%').attr('stop-color', 'transparent')

    // Create animation with smoother transitions
    defs
      .append('animate')
      .attr('xlink:href', '#pulseGradient')
      .attr('attributeName', 'x1')
      .attr('values', '-100%;200%')
      .attr('dur', '3s')
      .attr('repeatCount', 'indefinite')
      .attr('calcMode', 'linear')

    defs
      .append('animate')
      .attr('xlink:href', '#pulseGradient')
      .attr('attributeName', 'x2')
      .attr('values', '0%;300%')
      .attr('dur', '3s')
      .attr('repeatCount', 'indefinite')
      .attr('calcMode', 'linear')

    // Draw nodes
    const node = svg
      .append('g')
      .selectAll('.node')
      .data(sankeyData.nodes)
      .join('g')
      .attr('class', 'node')
      .attr('transform', d => `translate(${d.x0},${d.y0})`)

    // Node rectangles
    node
      .append('rect')
      .attr('height', d => (d.y1 || 0) - (d.y0 || 0))
      .attr('width', d => (d.x1 || 0) - (d.x0 || 0))
      .attr('fill', currentColors.neutral[800])
      .attr('opacity', 1)
      .attr('rx', 8)
      .attr('ry', 8)

    // Node labels and icons
    const nodeGroup = node
      .append('g')
      .attr('transform', d => {
        const x = ((d.x1 || 0) - (d.x0 || 0)) / 2
        const y = ((d.y1 || 0) - (d.y0 || 0)) / 2
        return `translate(${x},${y})`
      })
      .style('opacity', 1)

    // Token icons
    nodeGroup
      .append('image')
      .attr('href', d => d.logo)
      .attr('width', 24)
      .attr('height', 24)
      .attr('x', -12)
      .attr('y', -12)
      .style('opacity', 1)

    // Token labels
    nodeGroup
      .append('text')
      .attr('x', 0)
      .attr('y', 24)
      .attr('text-anchor', 'middle')
      .attr('fill', currentColors.neutral[200])
      .style('font-size', '14px')
      .style('font-weight', '600')
      .style('opacity', 1)
      .text(d => d.name)
      .style('pointer-events', 'none')

    // Calculate minimum node height based on text size and path width
    sankeyData.nodes.forEach(sankeyNode => {
      const heightMeasureText = svg
        .append('text')
        .attr('visibility', 'hidden')
        .style('font-size', '14px')
        .style('font-weight', '600')
        .text(sankeyNode.name)

      const bbox = heightMeasureText.node()?.getBBox()
      const textHeight = (bbox?.height || 0) + 40 // Base height for text + icon

      // Find the maximum path width connected to this node
      const connectedPaths = sankeyData.links.filter(link => link.source === sankeyNode || link.target === sankeyNode)
      const maxPathWidth = Math.max(...connectedPaths.map(path => path.width || 0))

      // Make node slightly bigger than the paths
      const minHeight = Math.max(textHeight, (maxPathWidth || 0) * 1.2) // 20% bigger than paths

      heightMeasureText.remove()

      // Adjust node height while maintaining center position
      if ((sankeyNode.y1 || 0) - (sankeyNode.y0 || 0) < minHeight) {
        const center = ((sankeyNode.y0 || 0) + (sankeyNode.y1 || 0)) / 2
        sankeyNode.y0 = center - minHeight / 2
        sankeyNode.y1 = center + minHeight / 2
      }
    })
  }, [width, height, nodes, links, currentColors])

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
