import {
  Currency as AlgebraCurrency,
  CurrencyAmount as AlgebraCurrencyAmount,
  Percent as AlgebraPercent,
  Token as AlgebraToken,
} from '@cryptoalgebra/custom-pools-sdk'
import { SmartRouter, SwapRouter } from '@cryptoalgebra/router-custom-pools-and-sliding-fee'
import { parseUnits } from '@ethersproject/units'
import { constructSDK } from '@orbs-network/liquidity-hub-sdk'
import { getPublicClient, readContracts, simulateContract } from '@wagmi/core'
import { BigNumber } from 'bignumber.js'
import { GraphQLClient } from 'graphql-request'
import type { Abi } from 'viem'
import { Address, Address as ViemAddress, zeroAddress } from 'viem'

import { colorThemes, CONTRACTS, serviceUrls } from '@/config'
import { AGGREGATOR_CONFIG, QuoteSource } from '@/config/routing'
import { ZERO_ADDRESS } from '@/constant'
import { routerAbi } from '@/constant/abi'
import { fusionQuoterAbi } from '@/constant/abi/fusion'
import integralQuoterV2Abi from '@/constant/abi/integral/quoterV2'
import { computeRealizedLPFeePercent } from '@/lib/fusion/computeRealizedLPFeePercent'
import { encodeRouteToPath, Trade } from '@/lib/fusion-sdk'
import { CurrencyAmount, JSBI, NATIVE, TradeType } from '@/lib/sdk'
import { fromWei } from '@/lib/utils'
import { wagmiConfig } from '@/lib/wagmi'
import {
  AggregatorQuoteParams,
  BaseQuoteParams,
  OpenOceanQuoteParams,
  QuoteReponse,
  V1QuoteParams,
  V3QuoteParams,
} from '@/state/quotes/types'
import {
  calculateQuoteDetails,
  getFusionRoutes,
  getKyberRoutes,
  getOpenOceanRoutes,
  getV1Routes,
} from '@/state/quotes/utils'

// Kyber quote fetching
export const fetchKyberQuote = async ({
  currencyIn,
  currencyOut,
  fromAmount,
  slippage,
  currencyInUsdPrice,
  currencyOutUsdPrice,
  chainId,
}: BaseQuoteParams & { chainId: number }): Promise<QuoteReponse | null> => {
  try {
    const config = AGGREGATOR_CONFIG[chainId]?.KYBER
    if (!config) {
      console.debug('Kyber not configured for this chain')
      return null
    }

    const amountInWei = parseUnits(fromAmount, currencyIn.decimals)
    if (amountInWei.eq(0)) return null

    const inTokenAddress = currencyIn instanceof NATIVE ? config.NATIVE_ADDRESS : currencyIn.address
    const outTokenAddress = currencyOut instanceof NATIVE ? config.NATIVE_ADDRESS : currencyOut.address

    const response = await fetch(
      `${config.API}/routes?tokenIn=${inTokenAddress}&tokenOut=${outTokenAddress}&amountIn=${amountInWei.toString()}&source=lynex`,
    )
    const {
      data: { routeSummary },
    } = await response.json()
    if (!routeSummary) return null

    const outputAmountFormatted = fromWei(routeSummary.amountOut, currencyOut.decimals).toString()
    const quoteDetails = calculateQuoteDetails(
      outputAmountFormatted,
      fromAmount,
      currencyOut,
      slippage,
      currencyInUsdPrice,
      currencyOutUsdPrice,
    )

    return {
      quoteSource: QuoteSource.KYBER,
      ...quoteDetails,
      routes: getKyberRoutes(routeSummary),
      trade: {
        inputAmount: CurrencyAmount.fromRawAmount(currencyIn, JSBI.BigInt(amountInWei.toString())),
        outputAmount: CurrencyAmount.fromRawAmount(currencyOut, JSBI.BigInt(routeSummary.amountOut)),
        minimumAmountOut: quoteDetails.minimumAmountOut,
        executionData: routeSummary,
      },
    }
  } catch (error) {
    console.error('Kyber quote error:', error)
    return null
  }
}

// Odos quote fetching
export const fetchOdosQuote = async ({
  currencyIn,
  currencyOut,
  fromAmount,
  slippage,
  account,
  chainId,
  currencyInUsdPrice,
  currencyOutUsdPrice,
}: AggregatorQuoteParams & { chainId: number }): Promise<QuoteReponse | null> => {
  try {
    const config = AGGREGATOR_CONFIG[chainId]?.ODOS
    if (!config) {
      console.debug('Odos not configured for this chain')
      return null
    }

    if (!currencyIn || !currencyOut) return null

    const amountInWei = parseUnits(fromAmount, currencyIn.decimals)
    if (amountInWei.eq(0)) return null

    const quoteRequestBody = {
      chainId,
      inputTokens: [
        {
          tokenAddress: (currencyIn instanceof NATIVE ? ZERO_ADDRESS : currencyIn.address) as Address,
          amount: amountInWei.toString(),
        },
      ],
      outputTokens: [
        {
          tokenAddress: (currencyOut instanceof NATIVE ? ZERO_ADDRESS : currencyOut.address) as Address,
          proportion: 1,
        },
      ],
      userAddr: account,
      slippageLimitPercent: slippage,
      pathVizImage: true,
      disableRFQs: true,
      compact: false,
      sourceWhitelist: config.SOURCES,
      referralCode: config.REFERRAL_CODE,
      pathVizImageConfig: {
        linkColors: [
          colorThemes[chainId].secondary[200],
          colorThemes[chainId].tertiary[200],
          colorThemes[chainId].warn[400],
          colorThemes[chainId].primary[600],
        ],
        nodeColor: colorThemes[chainId].neutral[600],
        nodeTextColor: colorThemes[chainId].neutral[200],
        legendTextColor: colorThemes[chainId].neutral[50],
        height: 300,
      },
    }

    const response = await fetch(config.API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(quoteRequestBody),
    })

    if (response.status !== 200) return null
    const data = await response.json()
    if (!data.outAmounts?.[0]) return null

    const outputAmountFormatted = fromWei(data.outAmounts[0], currencyOut.decimals).toString()
    const quoteDetails = calculateQuoteDetails(
      outputAmountFormatted,
      fromAmount,
      currencyOut,
      slippage,
      currencyInUsdPrice,
      currencyOutUsdPrice,
    )

    return {
      quoteSource: QuoteSource.ODOS,
      ...quoteDetails,
      trade: {
        ...data,
        inputAmount: CurrencyAmount.fromRawAmount(currencyIn, JSBI.BigInt(amountInWei.toString())),
        outputAmount: CurrencyAmount.fromRawAmount(currencyOut, JSBI.BigInt(data.outAmounts[0])),
        minimumAmountOut: quoteDetails.minimumAmountOut,
        route: data.pathId,
        executionData: data.pathId,
      },
      routeImage: data?.pathVizImage,
    }
  } catch (error) {
    console.error('Odos quote error:', error)
    return null
  }
}

// OpenOcean quote fetching
export const fetchOpenOceanQuote = async ({
  currencyIn,
  currencyOut,
  fromAmount,
  account,
  slippage,
  gasPrice,
  chainId,
  currencyInUsdPrice,
  currencyOutUsdPrice,
}: OpenOceanQuoteParams & { chainId: number }): Promise<QuoteReponse | null> => {
  try {
    const config = AGGREGATOR_CONFIG[chainId]?.OPENOCEAN
    if (!config) {
      console.debug('OpenOcean not configured for this chain')
      return null
    }

    const amountInWei = parseUnits(fromAmount, currencyIn.decimals)
    if (amountInWei.eq(0)) return null

    const params = new URLSearchParams({
      inTokenAddress:
        currencyIn instanceof NATIVE ? AGGREGATOR_CONFIG[chainId].KYBER.NATIVE_ADDRESS : currencyIn.address,
      outTokenAddress:
        currencyOut instanceof NATIVE ? AGGREGATOR_CONFIG[chainId].KYBER.NATIVE_ADDRESS : currencyOut.address,
      amount: fromWei(amountInWei.toString(), currencyIn.decimals).toString(),
      gasPrice,
      slippage: slippage.toString(),
      account,
      referrer: config.REFERRER,
      enabledDexIds: config.ENABLED_DEX_IDS,
      connectors: config.CONNECTORS,
    })

    const response = await fetch(`${config.API}/quote?${params.toString()}`)
    const { data } = await response.json()
    if (!data?.outAmount) return null

    const outputAmountFormatted = fromWei(data.outAmount, currencyOut.decimals).toString()
    const quoteDetails = calculateQuoteDetails(
      outputAmountFormatted,
      fromAmount,
      currencyOut,
      slippage,
      currencyInUsdPrice,
      currencyOutUsdPrice,
    )

    return {
      quoteSource: QuoteSource.OPENOCEAN,
      ...quoteDetails,
      routes: getOpenOceanRoutes(data.path),
      trade: {
        inputAmount: CurrencyAmount.fromRawAmount(currencyIn, JSBI.BigInt(amountInWei.toString())),
        outputAmount: CurrencyAmount.fromRawAmount(currencyOut, JSBI.BigInt(data.outAmount)),
        minimumAmountOut: quoteDetails.minimumAmountOut,
        executionData: data.data,
      },
    }
  } catch (error) {
    console.error('OpenOcean quote error:', error)
    return null
  }
}

// V3 (Fusion) quote fetching
export const fetchV3Quote = async ({
  amountIn,
  amountOut,
  currencyIn,
  currencyOut,
  v3Routes,
  chainId,
  slippage,
  fromAmount,
  currencyInUsdPrice,
  currencyOutUsdPrice,
  tradeType = TradeType.EXACT_INPUT,
}: V3QuoteParams): Promise<QuoteReponse | null> => {
  try {
    const isExactIn = tradeType === TradeType.EXACT_INPUT
    const amount = isExactIn ? amountIn : amountOut
    if (!amount) return null

    const quoteInputs = v3Routes.map(route => [
      encodeRouteToPath(route, !isExactIn),
      `0x${amount.quotient.toString(16)}`,
    ])

    const quoteCalls = quoteInputs.map(params => ({
      address: CONTRACTS.fusionQuoter[chainId],
      abi: fusionQuoterAbi,
      functionName: isExactIn ? 'quoteExactInput' : 'quoteExactOutput',
      args: params,
    }))

    // @ts-ignore
    const quotesResults = await readContracts(wagmiConfig, { contracts: quoteCalls })
    if (!quotesResults?.length) return null

    const { bestRoute, bestAmount } = quotesResults.reduce(
      (currentBest, quote, i) => {
        if (!quote.result) return currentBest
        if (currentBest.bestAmount === null) {
          return { bestRoute: v3Routes[i], bestAmount: quote.result[0] }
        }
        const isBetter = isExactIn ? currentBest.bestAmount < quote.result[0] : currentBest.bestAmount > quote.result[0]
        return isBetter ? { bestRoute: v3Routes[i], bestAmount: quote.result[0] } : currentBest
      },
      { bestRoute: null, bestAmount: null },
    )

    if (!bestRoute || !bestAmount) return null

    const trade = Trade.createUncheckedTrade({
      route: bestRoute,
      tradeType,
      inputAmount: isExactIn ? amountIn : CurrencyAmount.fromRawAmount(currencyIn, bestAmount.toString()),
      outputAmount: isExactIn ? CurrencyAmount.fromRawAmount(currencyOut, bestAmount.toString()) : amountOut,
    })

    if (!trade) return null

    const realizedLpFeePercent = computeRealizedLPFeePercent(trade)
    const realizedLPFee = trade.inputAmount.multiply(realizedLpFeePercent)

    const quoteDetails = calculateQuoteDetails(
      trade.outputAmount.toExact(),
      fromAmount,
      currencyOut,
      slippage,
      currencyInUsdPrice,
      currencyOutUsdPrice,
    )

    return {
      quoteSource: QuoteSource.FUSION,
      ...quoteDetails,
      fee: realizedLPFee.toSignificant(6),
      routes: getFusionRoutes(trade),
      trade: {
        inputAmount: trade.inputAmount,
        outputAmount: trade.outputAmount,
        minimumAmountOut: quoteDetails.minimumAmountOut,
        executionData: trade,
      },
    }
  } catch (error) {
    console.error('V3 Fusion quote error:', error)
    return null
  }
}

// V1 quote fetching
export const fetchV1Quote = async ({
  v1Routes,
  amountIn,
  chainId,
  slippage,
  currencyOut,
  fromAmount,
  currencyInUsdPrice,
  currencyOutUsdPrice,
}: V1QuoteParams): Promise<QuoteReponse | null> => {
  try {
    const contractCalls = v1Routes.map(route => ({
      address: CONTRACTS.solidlyRouter[chainId],
      abi: routerAbi,
      functionName: 'getAmountsOut',
      args: [amountIn.quotient, route],
    }))

    // @ts-ignore
    const results = await readContracts(wagmiConfig, { contracts: contractCalls })

    const bestRoute = results.reduce(
      (best, result, index) => {
        if (result.status !== 'success') return best
        const amount = new BigNumber(result.result[result.result.length - 1].toString())
        return amount.gt(best.amount) ? { amount, index } : best
      },
      { amount: new BigNumber(0), index: 0 },
    )

    if (bestRoute.amount.isZero()) return null

    const outputAmountFormatted = fromWei(bestRoute.amount, currencyOut.decimals).toString()
    const quoteDetails = calculateQuoteDetails(
      outputAmountFormatted,
      fromAmount,
      currencyOut,
      slippage,
      currencyInUsdPrice,
      currencyOutUsdPrice,
    )

    return {
      quoteSource: QuoteSource.V1,
      ...quoteDetails,
      routes: getV1Routes(v1Routes[bestRoute.index]),
      trade: {
        inputAmount: amountIn,
        outputAmount: CurrencyAmount.fromRawAmount(currencyOut, JSBI.BigInt(bestRoute.amount.toString())),
        minimumAmountOut: quoteDetails.minimumAmountOut,
        executionData: v1Routes[bestRoute.index],
      },
    }
  } catch (error) {
    console.error('V1 quote error:', error)
    return null
  }
}

export const fetchLiquidityHubQuote = async ({
  currencyIn,
  currencyOut,
  chainId,
  fromAmount,
  account,
  slippage,
  currencyInUsdPrice,
  currencyOutUsdPrice,
  signal,
}: AggregatorQuoteParams & { bestQuote?: QuoteReponse; signal: AbortSignal }): Promise<QuoteReponse | null> => {
  try {
    const sdk = constructSDK({ partner: 'lynex', chainId })
    const amountInWei = parseUnits(fromAmount, currencyIn.decimals)
    if (amountInWei.eq(0)) return null

    const quote = await sdk.getQuote({
      fromToken: currencyIn?.wrapped.address,
      toToken: currencyOut.isNative ? zeroAddress : currencyOut?.wrapped.address,
      inAmount: amountInWei.toString(),
      dexMinAmountOut: '-1',
      account,
      slippage,
      timeout: 4_000, // 4 seconds timeout
      signal,
    })

    const outputAmountFormatted = fromWei(quote.outAmountWS, currencyOut.decimals).toString()
    const quoteDetails = {
      ...calculateQuoteDetails(
        outputAmountFormatted,
        fromAmount,
        currencyOut,
        slippage,
        currencyInUsdPrice,
        currencyOutUsdPrice,
      ),
      minimumAmountOut: fromWei(quote.userMinOutAmountWithGas, currencyOut.decimals).toString(),
    }

    return {
      quoteSource: QuoteSource.LIQUIDITY_HUB,
      ...quoteDetails,
      trade: {
        inputAmount: CurrencyAmount.fromRawAmount(currencyIn, JSBI.BigInt(amountInWei.toString())),
        outputAmount: CurrencyAmount.fromRawAmount(currencyOut, JSBI.BigInt(quote.outAmountWS)),
        minimumAmountOut: quoteDetails.minimumAmountOut,
        executionData: quote,
      },
    }
  } catch {
    return null
  }
}

// Algebra Integral quote fetching
export const fetchIntegralQuote = async ({
  currencyIn,
  currencyOut,
  fromAmount,
  slippage,
  account,
  chainId,
  currencyInUsdPrice,
  currencyOutUsdPrice,
}: AggregatorQuoteParams & { chainId: number }): Promise<QuoteReponse | null> => {
  try {
    if (!currencyIn || !currencyOut || !fromAmount) return null

    const amountInWei = parseUnits(fromAmount, currencyIn.decimals)
    if (amountInWei.eq(0)) return null

    // Try SmartRouter multi-hop first
    try {
      const tokenInAddr =
        currencyIn instanceof NATIVE ? (CONTRACTS.wrappedNative[chainId] as Address) : (currencyIn.address as Address)
      const tokenOutAddr =
        currencyOut instanceof NATIVE ? (CONTRACTS.wrappedNative[chainId] as Address) : (currencyOut.address as Address)

      const algebraTokenIn = new AlgebraToken(
        chainId,
        tokenInAddr,
        currencyIn.decimals,
        currencyIn.symbol,
        currencyIn?.name || currencyIn.symbol,
      )
      const algebraTokenOut = new AlgebraToken(
        chainId,
        tokenOutAddr,
        currencyOut.decimals,
        currencyOut.symbol,
        currencyOut?.name || currencyOut.symbol,
      )

      const publicClient = getPublicClient(wagmiConfig)

      const candidatePools = await SmartRouter.getV3CandidatePools({
        currencyA: algebraTokenIn as AlgebraCurrency,
        currencyB: algebraTokenOut as AlgebraCurrency,
        onChainProvider: (() => publicClient) as any,
        subgraphProvider: () => new (GraphQLClient as any)(serviceUrls[chainId].fusionGraph) as any,
      })

      const poolProvider = SmartRouter.createStaticPoolProvider(candidatePools)

      const algebraAmountIn = AlgebraCurrencyAmount.fromRawAmount(algebraTokenIn, amountInWei.toString())

      const bestTrade = await SmartRouter.getBestTrade(
        algebraAmountIn as any,
        algebraTokenOut as any,
        TradeType.EXACT_INPUT,
        {
          gasPriceWei: () => (publicClient as any).getGasPrice(),
          maxHops: 2,
          maxSplits: 3,
          poolProvider,
          quoteProvider: SmartRouter.quoteProvider[chainId],
          quoterOptimization: true,
        },
      )

      if (bestTrade) {
        const outputAmountFormatted = bestTrade.outputAmount.toExact()
        const quoteDetails = calculateQuoteDetails(
          outputAmountFormatted,
          fromAmount,
          currencyOut,
          slippage,
          currencyInUsdPrice,
          currencyOutUsdPrice,
        )

        const { calldata, value } = account
          ? SwapRouter.swapCallParameters(bestTrade as any, {
              recipient: account as Address,
              slippageTolerance: new AlgebraPercent(Math.floor(slippage * 100), 10_000),
              deadlineOrPreviousBlockhash: Math.floor(Date.now() / 1000) + 60 * 10, // 10 minutes
            })
          : { value: undefined, calldata: undefined }

        return {
          quoteSource: QuoteSource.INTEGRAL,
          ...quoteDetails,
          routes: [
            {
              percentage: 100,
              path:
                (bestTrade.routes?.[0]?.path?.slice(0, -1)?.map((t: any, i: number, arr: any[]) => ({
                  tokenIn: t?.wrapped?.address,
                  tokenOut: arr?.[i + 1]?.wrapped?.address,
                  percentage: 100,
                })) as any) ?? [],
            },
          ],
          trade: {
            inputAmount: CurrencyAmount.fromRawAmount(currencyIn, JSBI.BigInt(amountInWei.toString())),
            outputAmount: CurrencyAmount.fromRawAmount(
              currencyOut,
              JSBI.BigInt(bestTrade.outputAmount.quotient.toString()),
            ),
            minimumAmountOut: quoteDetails.minimumAmountOut,
            executionData: {
              kind: 'integral-smart-router',
              router: CONTRACTS.algebraIntegralRouter[chainId] as Address,
              calldata,
              value,
            },
          },
        }
      }
    } catch {
      // Fall back to single-hop quoter if SmartRouter fails
    }

    // Single-hop quote using Integral QuoterV2 (ensure wrapped addresses for NATIVE)
    const tokenIn = currencyIn instanceof NATIVE ? (CONTRACTS.wrappedNative[chainId] as Address) : currencyIn.address
    const tokenOut = currencyOut instanceof NATIVE ? (CONTRACTS.wrappedNative[chainId] as Address) : currencyOut.address

    const { result } = await simulateContract(wagmiConfig, {
      address: CONTRACTS.algebraIntegralQuoter[chainId] as ViemAddress,
      abi: integralQuoterV2Abi as unknown as Abi,
      functionName: 'quoteExactInputSingle',
      args: [
        {
          tokenIn,
          tokenOut,
          deployer: zeroAddress,
          amountIn: BigInt(amountInWei.toString()),
          limitSqrtPrice: 0n,
        },
      ],
      chainId,
      account: account as ViemAddress,
    })

    if (!result) return null

    const amountOutRaw = result[0] as bigint
    const outputAmountFormatted = fromWei(amountOutRaw.toString(), currencyOut.decimals).toString()

    const quoteDetails = calculateQuoteDetails(
      outputAmountFormatted,
      fromAmount,
      currencyOut,
      slippage,
      currencyInUsdPrice,
      currencyOutUsdPrice,
    )

    return {
      quoteSource: QuoteSource.INTEGRAL,
      ...quoteDetails,
      routes: [
        {
          percentage: 100,
          path: [
            {
              tokenIn: tokenIn as string,
              tokenOut: tokenOut as string,
              percentage: 100,
            },
          ],
        },
      ],
      trade: {
        inputAmount: CurrencyAmount.fromRawAmount(currencyIn, JSBI.BigInt(amountInWei.toString())),
        outputAmount: CurrencyAmount.fromRawAmount(currencyOut, JSBI.BigInt(amountOutRaw.toString())),
        minimumAmountOut: quoteDetails.minimumAmountOut,
        executionData: {
          kind: 'integral-single-hop',
          tokenIn,
          tokenOut,
          amountIn: amountInWei.toString(),
          minAmountOut: quoteDetails.minimumAmountOut,
        },
      },
    }
  } catch (error) {
    console.error('Integral quote error:', error)
    return null
  }
}
