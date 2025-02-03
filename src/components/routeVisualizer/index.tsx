import * as d3 from 'd3'
import { Address } from 'viem'

import { useProject } from '@/context/ProjectProvider'
import { Asset } from '@/state/assets'
import { useAssets } from '@/state/assets/hooks'
import { Route } from '@/state/quotes/types'

import { SankeyChart } from './SankeyChart'

interface RouteVisualizerProps {
  routes: Route[]
  inputToken: Asset
  outputToken: Asset
}

interface PathHop {
  tokenIn: string | Address | { address: string }
  tokenOut: string | Address | { address: string }
  percentage: number
}

export function RouteVisualizer({ routes, inputToken, outputToken }: RouteVisualizerProps) {
  const { data: assets } = useAssets()
  const { currentColors } = useProject()

  try {
    if (!routes?.length || !assets?.length) return <></>

    const formatNodesAndLinks = () => {
      try {
        const uniqueNodes = new Set<string>()
        const nodes = []
        const links = []

        const themeColors = [
          currentColors.secondary[200],
          currentColors.tertiary[200],
          currentColors.warn[400],
          currentColors.primary[600],
        ]

        const getRouteColor = (index: number) => {
          const baseColor = themeColors[index % themeColors.length]
          return d3.color(baseColor)?.copy({ opacity: 0.8 })?.toString() || baseColor
        }

        const getTokenDisplay = (tokenAddress: string | Address) => {
          if (typeof tokenAddress !== 'string') return ''
          const asset = assets.find(a => a.address.toLowerCase() === tokenAddress.toLowerCase())
          if (asset?.logoURI) {
            return asset.logoURI
          }
          return `${tokenAddress.slice(0, 6)}...${tokenAddress.slice(-4)}`
        }

        const getTokenAddress = (token: string | Address | { address: string }): string => {
          if (typeof token === 'string') return token
          if ('address' in token) return token.address
          return token as string
        }

        // Add input token node
        const inputNodeId = `${inputToken.address}-input` as Address
        uniqueNodes.add(inputNodeId)
        nodes.push({
          id: inputNodeId,
          name: inputToken.symbol,
          logo: inputToken.logoURI || getTokenDisplay(inputToken.address as Address),
        })

        // Add output token node
        const outputNodeId = `${outputToken.address}-output` as Address
        uniqueNodes.add(outputNodeId)
        nodes.push({
          id: outputNodeId,
          name: outputToken.symbol,
          logo: outputToken.logoURI || getTokenDisplay(outputToken.address as Address),
        })

        // Process each route
        routes.forEach((route, routeIndex) => {
          let prevToken = inputNodeId

          const pathColor = getRouteColor(routeIndex)

          if (route.path.length === 1) {
            links.push({
              source: prevToken,
              target: outputNodeId,
              value: route.percentage,
              color: pathColor,
            })
            return
          }

          route.path.forEach((hop: PathHop, hopIndex) => {
            if (hopIndex === route.path.length - 1) {
              links.push({
                source: prevToken,
                target: outputNodeId,
                value: route.percentage,
                color: pathColor,
              })
              return
            }

            const tokenOutAddress = getTokenAddress(hop.tokenOut)
            if (!tokenOutAddress) return

            const nodeId = `${tokenOutAddress}-${routeIndex}-${hopIndex}` as Address

            if (!uniqueNodes.has(nodeId)) {
              uniqueNodes.add(nodeId)
              const asset = assets.find(a => a.address.toLowerCase() === tokenOutAddress.toLowerCase())
              nodes.push({
                id: nodeId,
                name: asset?.symbol || getTokenDisplay(tokenOutAddress),
                logo: asset?.logoURI || getTokenDisplay(tokenOutAddress),
              })
            }

            links.push({
              source: prevToken,
              target: nodeId,
              value: route.percentage,
              color: pathColor,
            })

            prevToken = nodeId
          })
        })

        return { nodes, links }
      } catch (error) {
        console.error('Error formatting nodes and links:', error)
        return { nodes: [], links: [] }
      }
    }

    const { nodes, links } = formatNodesAndLinks()

    if (!nodes.length || !links.length) return <></>

    // Fixed container height
    const containerHeight = 200
    const minWidth = 1000
    const widthPerNode = 150 // Width allocation for each unique node

    // Calculate width while maintaining minimum
    const dynamicWidth = Math.max(minWidth, nodes.length * widthPerNode)

    return (
      <div className='border-1 relative w-full' style={{ height: containerHeight }}>
        <SankeyChart width={dynamicWidth} height={containerHeight} nodes={nodes} links={links} />
      </div>
    )
  } catch (error) {
    console.error('Error in RouteVisualizer:', error)
    return <></>
  }
}
