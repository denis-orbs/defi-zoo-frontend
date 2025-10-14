// import { Asset } from '@/state/assets'
import BigNumber from 'bignumber.js'

import { V1Route } from '@/hooks/v1/useV1Routes'
import { Currency, CurrencyAmount, JSBI } from '@/lib/sdk'
import { Route } from '@/state/quotes/types'

// Helper function to calculate price impact using USD prices
const calculatePriceImpact = (
  inputAmount: string | number,
  inputUsdPrice: string | number,
  outputAmount: string | number,
  outputUsdPrice: string | number,
): string => {
  try {
    // Calculate USD values
    const inputValueUSD = new BigNumber(inputAmount).times(inputUsdPrice)
    const outputValueUSD = new BigNumber(outputAmount).times(outputUsdPrice)

    // Calculate price impact: (inputUSD - outputUSD) / inputUSD * 100
    const impact = inputValueUSD.minus(outputValueUSD).div(inputValueUSD).times(100)

    // Return 0 if negative (meaning you're getting more value than putting in)
    return impact.lt(0) ? '0' : impact.toFixed(2)
  } catch (error) {
    console.error('Price impact calculation error:', error)
    return '0'
  }
}

// Helper function for common quote calculations
export const calculateQuoteDetails = (
  outputAmount: string,
  fromAmount: string,
  currencyOut: Currency,
  slippage: number,
  currencyInUsdPrice: string,
  currencyOutUsdPrice: string,
) => {
  const rate = new BigNumber(outputAmount).div(fromAmount)

  // Convert the decimal output amount to the smallest unit (wei equivalent)
  const outputAmountInWei = new BigNumber(outputAmount)
    .times(new BigNumber(10).pow(currencyOut.decimals))
    .integerValue(BigNumber.ROUND_DOWN)
    .toString()

  const outputAmountBN = CurrencyAmount.fromRawAmount(currencyOut, JSBI.BigInt(outputAmountInWei))

  const minimumAmountOut = outputAmountBN
    .multiply(JSBI.BigInt(10000 - Math.floor(slippage * 100)))
    .divide(JSBI.BigInt(10000))

  return {
    outputAmount,
    minimumAmountOut: minimumAmountOut.toExact(),
    rate: rate.toFixed(4),
    invertedRate: new BigNumber(1).div(rate).toFixed(8),
    priceImpact: calculatePriceImpact(fromAmount, currencyInUsdPrice, outputAmount, currencyOutUsdPrice),
  }
}

export const getKyberRoutes = (routeSummary: any): Route[] | null => {
  try {
    const routes = routeSummary?.route
    if (!routes?.length) return null

    const totalInput = routes.reduce((sum, hops) => sum + Number(hops[0].swapAmount), 0)
    if (!totalInput) return null

    return routes.map(hops => ({
      percentage: (Number(hops[0].swapAmount) / totalInput) * 100,
      path: hops.map(hop => ({
        tokenIn: hop.tokenIn,
        tokenOut: hop.tokenOut,
        percentage: (Number(hop.swapAmount) / totalInput) * 100,
      })),
    }))
  } catch (error) {
    console.error('Error in getKyberRoutes:', error)
    return null
  }
}

export const getOpenOceanRoutes = (pathData: any): Route[] | null => {
  try {
    if (!pathData?.routes?.length) return null

    return pathData.routes.map(route => ({
      percentage: route.percentage,
      path: route.subRoutes.map(hop => ({
        tokenIn: hop.from,
        tokenOut: hop.to,
        percentage: route.percentage,
      })),
    }))
  } catch (error) {
    console.error('Error in getOpenOceanRoutes:', error)
    return null
  }
}

export const getFusionRoutes = (trade: any): Route[] | null => {
  try {
    if (!trade?.swaps?.length) return null

    return [
      {
        percentage: 100,
        path: trade.swaps[0].route.tokenPath.slice(0, -1).map((token, i, tokens) => ({
          tokenIn: token,
          tokenOut: tokens[i + 1],
          percentage: 100,
        })),
      },
    ]
  } catch (error) {
    console.error('Error in getFusionRoutes:', error)
    return null
  }
}

export const getV1Routes = (route: V1Route[]): Route[] | null => {
  try {
    if (!route?.length) return null

    return [
      {
        percentage: 100,
        path: route.slice(0, -1).map(token => ({
          tokenIn: token.from,
          tokenOut: token.to,
          percentage: 100,
        })),
      },
    ]
  } catch (error) {
    console.error('Error in getV1Routes:', error)
    return null
  }
}

export const getGluexRoutes = (
  liquidityModules: string[],
  inputTokenAddress: string,
  outputTokenAddress: string,
): Route[] | null => {
  try {
    if (!liquidityModules?.length) return null
    console.log('GlueX liquidityModules:', liquidityModules)

    // GlueX does not provide intermediate token addresses
    return [
      {
        percentage: 100,
        path: [
          {
            tokenIn: inputTokenAddress,
            tokenOut: outputTokenAddress,
            percentage: 100,
          },
        ],
      },
    ]
  } catch (error) {
    console.error('Error in getGluexRoutes:', error)
    return null
  }
}
