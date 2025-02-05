import { Address } from 'viem'

import { V1Route } from '@/hooks/v1/useV1Routes'
import { Currency, CurrencyAmount, NATIVE, Token, TradeType } from '@/lib/sdk'

export enum QuoteSource {
  FUSION = 'Fusion',
  V1 = 'V1',
  KYBER = 'KyberSwap',
  ODOS = 'Odos',
  OPENOCEAN = 'OpenOcean',
  LIQUIDITY_HUB = 'LiquidityHub',
}

export type RouteHop = {
  tokenIn: string
  tokenOut: string
  percentage: number
}

export type Route = {
  percentage: number
  path: RouteHop[]
}

export type QuoteReponse = {
  quoteSource: QuoteSource
  outputAmount: string
  minimumAmountOut: string
  priceImpact: string
  fee?: string
  routeImage?: string
  routes?: Route[]
  trade: {
    inputAmount: CurrencyAmount<Currency>
    outputAmount: CurrencyAmount<Currency>
    minimumAmountOut: string
    executionData: any
  }
}

export type BaseQuoteParams = {
  currencyIn: Token | NATIVE
  currencyOut: Token | NATIVE
  fromAmount: string
  slippage: number
  currencyInUsdPrice: string
  currencyOutUsdPrice: string
}

export type AggregatorQuoteParams = BaseQuoteParams & {
  account: Address
  chainId: number
}

export type OpenOceanQuoteParams = AggregatorQuoteParams & {
  gasPrice: string
}

export type V3QuoteParams = BaseQuoteParams & {
  amountIn?: CurrencyAmount<Token | NATIVE>
  amountOut?: CurrencyAmount<Token | NATIVE>
  v3Routes: any[]
  chainId: number
  tradeType?: TradeType
}

export type V1QuoteParams = BaseQuoteParams & {
  v1Routes: V1Route[][]
  amountIn: CurrencyAmount<Currency>
  chainId: number
}
