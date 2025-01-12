import { Asset } from '@/state/assets'

import { SankeyChart } from './SankeyChart'

interface RouteVisualizerProps {
  route: any
  inputToken: Asset
  outputToken: Asset
}

export function RouteVisualizer({ route, inputToken, outputToken }: RouteVisualizerProps) {
  const width = 800
  const height = 250

  if (!route) return null
  const formatNodesAndLinks = () => {
    const uniqueNodes = new Set<string>()
    const nodes = []
    const links = []

    // Create a deterministic color generator based on token symbol
    const getTokenColor = (token: string) => {
      // Generate a simple hash of the token symbol without bitwise operations
      const hash = Math.abs(token.split('').reduce((acc, char) => acc * 31 + char.charCodeAt(0), 0)) % 360

      // Use the hash to generate HSL color with good saturation and lightness
      return `hsl(${hash}, 70%, 50%)`
    }

    // Add input token
    uniqueNodes.add(inputToken.symbol)
    nodes.push({ id: inputToken.symbol, name: inputToken.symbol })

    // Process each route
    route.routes.forEach(subRoute => {
      let prevToken = inputToken.symbol

      // Add nodes and links for each pool in the route
      subRoute.pools.forEach(pool => {
        if (!uniqueNodes.has(pool.tokenOut)) {
          uniqueNodes.add(pool.tokenOut)
          nodes.push({ id: pool.tokenOut, name: pool.tokenOut })
        }

        // Color based on the source token
        links.push({
          source: prevToken,
          target: pool.tokenOut,
          value: subRoute.percentage,
          color: getTokenColor(prevToken), // Use token-based color
        })

        prevToken = pool.tokenOut
      })

      if (!uniqueNodes.has(outputToken.symbol)) {
        uniqueNodes.add(outputToken.symbol)
        nodes.push({ id: outputToken.symbol, name: outputToken.symbol })
      }

      if (prevToken !== outputToken.symbol) {
        links.push({
          source: prevToken,
          target: outputToken.symbol,
          value: subRoute.percentage,
          color: getTokenColor(prevToken), // Use token-based color
        })
      }
    })

    return { nodes, links }
  }

  if (!route) return null

  const { nodes, links } = formatNodesAndLinks()

  return (
    <div className='relative h-[200px] w-full rounded-lg bg-slate-800/50 p-4'>
      <SankeyChart width={width} height={height} nodes={nodes} links={links} />
    </div>
  )
}
