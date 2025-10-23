import {
  computePoolAddress,
  Currency as AlgebraCurrency,
  CurrencyAmount as AlgebraCurrencyAmount,
  DEFAULT_TICK_SPACING,
  encodeRouteToPath as encodeAlgebraRouteToPath,
  Pool as AlgebraPool,
  Route as AlgebraRoute,
  Token as AlgebraToken,
  Trade as AlgebraTrade,
} from '@cryptoalgebra/custom-pools-sdk'
import { parseUnits } from '@ethersproject/units'
import { constructSDK } from '@orbs-network/liquidity-hub-sdk'
import { readContracts } from '@wagmi/core'
import { BigNumber } from 'bignumber.js'
import { Address, zeroAddress } from 'viem'

import { colorThemes, CONTRACTS } from '@/config'
import { AGGREGATOR_CONFIG, BASES_TO_CHECK_TRADES_AGAINST, QuoteSource } from '@/config/routing'
import { ZERO_ADDRESS } from '@/constant'
import { routerAbi } from '@/constant/abi'
import { fusionQuoterAbi } from '@/constant/abi/fusion'
import integralQuoterV2Abi from '@/constant/abi/integral/quoterV2'
import { infoClient } from '@/graphql/clients'
import { MultiplePoolsDocument } from '@/graphql/generated/graphql'
import { computeRealizedLPFeePercent } from '@/lib/fusion/computeRealizedLPFeePercent'
import { encodeRouteToPath, Trade } from '@/lib/fusion-sdk'
import { CurrencyAmount, JSBI, NATIVE, TradeType } from '@/lib/sdk'
import { fromWei } from '@/lib/utils'
import { wagmiConfig } from '@/lib/wagmi'
import { fetchIntegralQuoteOptimized } from '@/state/algebra/integralQuote'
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
  getGluexRoutes,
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
    const results = await readContracts(wagmiConfig, { batchSize: 200_052, contracts: contractCalls })

    console.log('results', results)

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
}: AggregatorQuoteParams & { chainId: number }): Promise<QuoteReponse | null> =>
  // Use optimized version with pooling caching
  fetchIntegralQuoteOptimized({
    currencyIn,
    currencyOut,
    fromAmount,
    slippage,
    account,
    chainId,
    currencyInUsdPrice,
    currencyOutUsdPrice,
  })

// Lightweight Algebra Integral quote using subgraph routes and QuoterV2 (exact-in only)
export const fetchIntegralLiteQuote = async ({
  amountIn,
  currencyIn,
  currencyOut,
  fromAmount,
  slippage,
  chainId,
  currencyInUsdPrice,
  currencyOutUsdPrice,
}: V3QuoteParams & AggregatorQuoteParams): Promise<QuoteReponse | null> => {
  try {
    // Preconditions
    if (!amountIn || !currencyIn || !currencyOut) return null
    const isExactIn = true

    // Token wrapping
    const tokenInAddr =
      currencyIn instanceof NATIVE ? (CONTRACTS.wrappedNative[chainId] as Address) : (currencyIn.address as Address)
    const tokenOutAddr =
      currencyOut instanceof NATIVE ? (CONTRACTS.wrappedNative[chainId] as Address) : (currencyOut.address as Address)

    // Algebra Token types
    const algebraTokenIn = new AlgebraToken(
      chainId,
      tokenInAddr,
      currencyIn.decimals,
      currencyIn.symbol,
      currencyIn?.name || currencyIn.symbol,
    ) as AlgebraCurrency

    const algebraTokenOut = new AlgebraToken(
      chainId,
      tokenOutAddr,
      currencyOut.decimals,
      currencyOut.symbol,
      currencyOut?.name || currencyOut.symbol,
    ) as AlgebraCurrency

    // Build base pairs and compute pool IDs for base deployer only
    const bases = BASES_TO_CHECK_TRADES_AGAINST[chainId] ?? []
    const tokenA = algebraTokenIn.wrapped as AlgebraToken
    const tokenB = algebraTokenOut.wrapped as AlgebraToken

    const basePairs: [AlgebraToken, AlgebraToken][] = bases
      .flatMap(base => bases.map(other => [base as unknown as AlgebraToken, other as unknown as AlgebraToken]))
      .filter(([t0, t1]) => !t0.equals(t1))

    const tokenPairs: [AlgebraToken, AlgebraToken][] = (
      tokenA && tokenB
        ? ([
            [tokenA, tokenB],
            ...bases.map(base => [tokenA, base as unknown as AlgebraToken]),
            ...bases.map(base => [tokenB, base as unknown as AlgebraToken]),
            ...basePairs,
          ] as [AlgebraToken, AlgebraToken][])
        : []
    )
      .filter(([t0, t1]) => !t0.equals(t1))
      .filter(
        ([t0, t1], i, arr) =>
          arr.findIndex(([a, b]) => (t0.equals(a) && t1.equals(b)) || (t0.equals(b) && t1.equals(a))) === i,
      )

    // Compute base pool addresses (base deployer)
    const poolIds = tokenPairs.map(([a, b]) => computePoolAddress({ tokenA: a, tokenB: b }))

    // Query subgraph pools
    const client = infoClient[chainId]
    if (!client) return null
    const { data } = await client.query({
      query: MultiplePoolsDocument,
      variables: { poolIds: poolIds.map(p => p.toLowerCase()) },
    })
    const poolsData = (data?.pools ?? []) as Array<any>
    if (!poolsData.length) return null

    // Construct Algebra Pool instances
    const algebraPools: { tokens: [AlgebraToken, AlgebraToken]; pool: any }[] = poolsData.map(pool => {
      const t0 = new AlgebraToken(
        chainId,
        pool.token0.id,
        Number(pool.token0.decimals),
        pool.token0.symbol,
        pool.token0.name,
      )
      const t1 = new AlgebraToken(
        chainId,
        pool.token1.id,
        Number(pool.token1.decimals),
        pool.token1.symbol,
        pool.token1.name,
      )
      return { tokens: [t0, t1] as [AlgebraToken, AlgebraToken], pool }
    })

    const poolEquals = (poolA: AlgebraPool, poolB: AlgebraPool): boolean =>
      poolA === poolB || (poolA.token0.equals(poolB.token0) && poolA.token1.equals(poolB.token1))

    const computeAllRoutes = (
      cIn: AlgebraCurrency,
      cOut: AlgebraCurrency,
      pools: { tokens: [AlgebraToken, AlgebraToken]; pool: any }[],
      _cid: number,
      currentPath: AlgebraPool[] = [],
      allPaths: AlgebraRoute<AlgebraCurrency, AlgebraCurrency>[] = [],
      startCurrencyIn: AlgebraCurrency = cIn,
      maxHops = 3,
    ): AlgebraRoute<AlgebraCurrency, AlgebraCurrency>[] => {
      const tokenIn = (cIn as any)?.wrapped
      const tokenOut = (cOut as any)?.wrapped
      if (!tokenIn || !tokenOut) throw new Error('Missing tokenIn/tokenOut')

      for (const p of pools) {
        try {
          const [tknA, tknB] = p.tokens
          const { liquidity, sqrtPrice: price, tick, fee, deployer } = p.pool
          const newPool = new AlgebraPool(
            tknA,
            tknB,
            +fee,
            price,
            deployer,
            liquidity,
            Number(tick),
            DEFAULT_TICK_SPACING,
          )
          const involves = newPool.involvesToken(tokenIn)
          const seen = currentPath.find(pathPool => poolEquals(newPool, pathPool))
          if (!involves || seen) {
            // skip
          } else {
            const outputToken = newPool.token0.equals(tokenIn) ? newPool.token1 : newPool.token0
            if (outputToken.equals(tokenOut)) {
              allPaths.push(new AlgebraRoute([...currentPath, newPool], startCurrencyIn, cOut))
            } else if (maxHops > 1) {
              computeAllRoutes(
                outputToken,
                cOut,
                pools,
                _cid,
                [...currentPath, newPool],
                allPaths,
                startCurrencyIn,
                maxHops - 1,
              )
            }
          }
        } catch {
          // ignore bad pool
        }
      }
      return allPaths
    }

    const routes = computeAllRoutes(algebraTokenIn, algebraTokenOut, algebraPools, chainId, [], [], algebraTokenIn, 3)
    if (!routes.length) return null

    // Build quote inputs
    const quoteInputs = routes.map(route => [
      encodeAlgebraRouteToPath(route, !isExactIn),
      `0x${amountIn.quotient.toString(16)}`,
    ])

    const quoteCalls = quoteInputs.map(params => ({
      address: CONTRACTS.algebraIntegralQuoter[chainId],
      abi: integralQuoterV2Abi,
      functionName: isExactIn ? 'quoteExactInput' : 'quoteExactOutput',
      args: params,
    }))

    // QuoterV2 quoteExactInput for each route
    // @ts-ignore
    const quotesResults = await readContracts(wagmiConfig, { contracts: quoteCalls })

    if (!quotesResults?.length) return null

    // Pick best route by amountOut (last element of amountOutList)
    const { bestRoute, bestAmountOut, _feeList, _priceAfterSwap } = quotesResults.reduce(
      (currentBest: any, quote: any, i: number) => {
        const { result } = quote
        if (!result) return currentBest
        const amountOutList = result[0]
        const lastOut = amountOutList?.[amountOutList.length - 1]
        if (lastOut == null) return currentBest
        if (currentBest.bestAmountOut === null || currentBest.bestAmountOut < lastOut) {
          return { bestRoute: routes[i], bestAmountOut: lastOut, _feeList: result[5], _priceAfterSwap: result[2] }
        }
        return currentBest
      },
      { bestRoute: null, bestAmountOut: null, _feeList: null, _priceAfterSwap: null },
    )

    if (!bestRoute || !bestAmountOut) return null

    // Build Algebra Trade (use Algebra CurrencyAmounts)
    const algebraInputAmount = AlgebraCurrencyAmount.fromRawAmount(algebraTokenIn, amountIn.quotient.toString())
    const algebraOutputAmount = AlgebraCurrencyAmount.fromRawAmount(algebraTokenOut, bestAmountOut.toString())

    const algebraTrade = AlgebraTrade.createUncheckedTrade({
      route: bestRoute as any,
      tradeType: TradeType.EXACT_INPUT,
      inputAmount: algebraInputAmount as any,
      outputAmount: algebraOutputAmount as any,
    })
    if (!algebraTrade) return null

    const realizedLpFeePercent = computeRealizedLPFeePercent(algebraTrade as any)
    const realizedLPFee = algebraTrade.inputAmount.multiply(realizedLpFeePercent)

    const quoteDetails = calculateQuoteDetails(
      algebraTrade.outputAmount.toExact(),
      fromAmount,
      currencyOut,
      slippage,
      currencyInUsdPrice,
      currencyOutUsdPrice,
    )

    // Routes for UI
    const uiRoutes = (bestRoute as any)?.tokenPath?.slice(0, -1).map((t: any, i: number, arr: any[]) => ({
      tokenIn: t?.wrapped?.address || t?.address,
      tokenOut: arr?.[i + 1]?.wrapped?.address || arr?.[i + 1]?.address,
      percentage: 100,
    }))

    return {
      quoteSource: QuoteSource.INTEGRAL,
      ...quoteDetails,
      fee: realizedLPFee.toSignificant(6),
      routes: uiRoutes ? [{ percentage: 100, path: uiRoutes }] : undefined,
      trade: {
        // Use UI CurrencyAmount for display
        inputAmount: CurrencyAmount.fromRawAmount(currencyIn, amountIn.quotient),
        outputAmount: CurrencyAmount.fromRawAmount(currencyOut, JSBI.BigInt(bestAmountOut.toString())),
        minimumAmountOut: quoteDetails.minimumAmountOut,
        executionData: {
          kind: 'integral-lite',
          algebraTrade,
        },
      },
    }
  } catch (e) {
    console.error('IntegralLite quote error:', e)
    return null
  }
}

// GlueX quote fetching
export const fetchGluexQuote = async ({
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
    const config = AGGREGATOR_CONFIG[chainId]?.GLUEX
    if (!config) {
      console.debug('GlueX not configured for this chain')
      return null
    }

    if (!currencyIn || !currencyOut) return null

    const amountInWei = parseUnits(fromAmount, currencyIn.decimals)
    if (amountInWei.eq(0)) return null

    // Convert chain ID to string format expected by GlueX
    const chainIdString = config.CHAIN_ID_STRING

    const priceRequestBody = {
      chainID: chainIdString,
      inputToken: (currencyIn instanceof NATIVE ? config.NATIVE_ADDRESS : currencyIn.address.toLowerCase()) as Address,
      outputToken: (currencyOut instanceof NATIVE
        ? config.NATIVE_ADDRESS
        : currencyOut.address.toLowerCase()) as Address,
      inputAmount: amountInWei.toString(),
      userAddress: account,
      outputReceiver: account,
      uniquePID: config.PARTNER_ID,
    }

    const response = await fetch(`${config.API}/price`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': config.API_KEY,
      },
      body: JSON.stringify(priceRequestBody),
    })

    if (!response.ok) {
      console.debug(`GlueX price request failed: ${response.status}`)
      return null
    }

    const responseData = await response.json()
    const data = responseData.result
    if (!data || !data.outputAmount) return null

    const outputAmountFormatted = fromWei(data.outputAmount, currencyOut.decimals).toString()
    const quoteDetails = calculateQuoteDetails(
      outputAmountFormatted,
      fromAmount,
      currencyOut,
      slippage,
      currencyInUsdPrice,
      currencyOutUsdPrice,
    )

    // Use GlueX's pre-calculated minimum amount instead of our calculation
    const minimumAmountOut = fromWei(data.minOutputAmount, currencyOut.decimals).toString()

    return {
      quoteSource: QuoteSource.GLUEX,
      ...quoteDetails,
      minimumAmountOut,
      routes: getGluexRoutes(
        data.liquidityModules || [],
        currencyIn instanceof NATIVE ? config.NATIVE_ADDRESS : currencyIn.address,
        currencyOut instanceof NATIVE ? config.NATIVE_ADDRESS : currencyOut.address,
      ),
      trade: {
        inputAmount: CurrencyAmount.fromRawAmount(currencyIn, JSBI.BigInt(amountInWei.toString())),
        outputAmount: CurrencyAmount.fromRawAmount(currencyOut, JSBI.BigInt(data.outputAmount)),
        minimumAmountOut,
        executionData: {
          priceData: data,
          chainID: chainIdString,
          inputToken: currencyIn instanceof NATIVE ? config.NATIVE_ADDRESS : currencyIn.address,
          outputToken: currencyOut instanceof NATIVE ? config.NATIVE_ADDRESS : currencyOut.address,
          inputAmount: amountInWei.toString(),
          userAddress: account,
          outputReceiver: account,
          uniquePID: config.PARTNER_ID,
          slippage: Math.floor(slippage * 100),
        },
      },
    }
  } catch (error) {
    console.error('GlueX quote error:', error)
    return null
  }
}
