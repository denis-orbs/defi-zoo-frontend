import { Token as AlgebraToken, TradeType } from '@cryptoalgebra/custom-pools-sdk'
import {
  Currency,
  CurrencyAmount as AlgebraCurrencyAmount,
  Percent as AlgebraPercent,
  SmartRouter,
  SwapRouter,
} from '@cryptoalgebra/router-custom-pools-and-sliding-fee'
import { parseUnits } from '@ethersproject/units'
import { getPublicClient, simulateContract } from '@wagmi/core'
import type { Abi } from 'viem'
import { Address, Address as ViemAddress, zeroAddress } from 'viem'

import { CONTRACTS, SupportedChainIds } from '@/config'
import { QuoteSource } from '@/config/routing'
import integralQuoterV2Abi from '@/constant/abi/integral/quoterV2'
import { initializeSmartRouterForChain, isSmartRouterConfigured } from '@/lib/algebra/smartRouterConfig'
import { CurrencyAmount, JSBI, NATIVE } from '@/lib/sdk'
import { fromWei } from '@/lib/utils'
import { wagmiConfig } from '@/lib/wagmi'
import { AggregatorQuoteParams, QuoteReponse } from '@/state/quotes/types'
import { calculateQuoteDetails } from '@/state/quotes/utils'

// Cache for candidate pools to reduce repeated fetches
const poolsCache = new Map<string, { pools: any; timestamp: number }>()
const CACHE_DURATION = 120_000 // 120 seconds

// Helper to get cache key
function getCacheKey(tokenA: string, tokenB: string, chainId: number): string {
  const [first, second] = tokenA < tokenB ? [tokenA, tokenB] : [tokenB, tokenA]
  return `${chainId}-${first}-${second}`
}

// Optimized Algebra Integral quote fetching with caching
export const fetchIntegralQuoteOptimized = async ({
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

    // Try SmartRouter multi-hop with optimizations
    try {
      const tokenInAddr =
        currencyIn instanceof NATIVE ? (CONTRACTS.wrappedNative[chainId] as Address) : (currencyIn.address as Address)
      const tokenOutAddr =
        currencyOut instanceof NATIVE ? (CONTRACTS.wrappedNative[chainId] as Address) : (currencyOut.address as Address)

      // Check cache first
      const cacheKey = getCacheKey(tokenInAddr, tokenOutAddr, chainId)
      const cached = poolsCache.get(cacheKey)
      const now = Date.now()
      // Create Algebra tokens
      const algebraTokenIn = new AlgebraToken(
        chainId,
        tokenInAddr,
        currencyIn.decimals,
        currencyIn.symbol,
        currencyIn?.name || currencyIn.symbol,
      ) as Currency

      const algebraTokenOut = new AlgebraToken(
        chainId,
        tokenOutAddr,
        currencyOut.decimals,
        currencyOut.symbol,
        currencyOut?.name || currencyOut.symbol,
      ) as Currency

      let candidatePools
      if (cached && now - cached.timestamp < CACHE_DURATION) {
        // Use cached pools
        candidatePools = cached.pools
      } else {
        // Ensure SmartRouter is initialized for this chain
        if (!isSmartRouterConfigured(chainId)) {
          initializeSmartRouterForChain(chainId as SupportedChainIds)
        }

        // Fetch candidate pools
        if (SmartRouter.publicClient?.[chainId] && SmartRouter.v3SubgraphClient?.[chainId]) {
          candidatePools = await SmartRouter.getV3CandidatePools({
            currencyA: algebraTokenIn,
            currencyB: algebraTokenOut,
            onChainProvider: () => SmartRouter.publicClient[chainId],
            subgraphProvider: () => SmartRouter.v3SubgraphClient[chainId],
          })
        }
        // Cache the pools
        poolsCache.set(cacheKey, { pools: candidatePools, timestamp: now })
      }

      // If no pools found, fall back to single-hop
      if (!candidatePools || candidatePools.length === 0) {
        throw new Error('No candidate pools found')
      }

      // Create pool provider
      const poolProvider = SmartRouter.createStaticPoolProvider(candidatePools)

      // Convert BigNumber to string for Algebra SDK - it handles JSBI conversion internally
      const algebraAmountIn = AlgebraCurrencyAmount.fromRawAmount(algebraTokenIn, amountInWei.toString())

      // Get gas price
      const gasPriceWei = SmartRouter.publicClient?.[chainId]
        ? () => SmartRouter.publicClient[chainId].getGasPrice()
        : () => getPublicClient(wagmiConfig, { chainId }).getGasPrice()

      // Get best trade with optimized parameters
      const bestTrade = await SmartRouter.getBestTrade(algebraAmountIn, algebraTokenOut, TradeType.EXACT_INPUT, {
        gasPriceWei,
        maxHops: 3, // Allow up to 3 hops
        maxSplits: 2, // Reduce splits for better performance
        poolProvider,
        quoteProvider: SmartRouter.quoteProvider?.[chainId],
        quoterOptimization: true,
        distributionPercent: 10, // Wider distribution for better prices
      })

      if (bestTrade && bestTrade.outputAmount.greaterThan('0')) {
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
          ? SwapRouter.swapCallParameters(bestTrade, {
              recipient: account,
              slippageTolerance: new AlgebraPercent(Math.floor(slippage * 100), 10_000),
              deadlineOrPreviousBlockhash: Math.floor(Date.now() / 1000) + 60 * 10, // 10 minutes
            })
          : { value: undefined, calldata: undefined }

        // Build route information
        const routes = bestTrade.routes.map((route: any) => ({
          percentage: (route.percent || 100).toFixed(0),
          path:
            route.path?.slice(0, -1)?.map((t: any, i: number, arr: any[]) => ({
              tokenIn: t?.wrapped?.address || t?.address,
              tokenOut: arr?.[i + 1]?.wrapped?.address || arr?.[i + 1]?.address,
              percentage: 100,
            })) ?? [],
        }))

        return {
          quoteSource: QuoteSource.INTEGRAL,
          ...quoteDetails,
          routes,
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
              bestTrade, // Store the full trade object for debugging
            },
          },
        }
      }
    } catch (e) {
      console.error('Integral SmartRouter error:', e)
      // Fall back to single-hop quoter
    }

    // Single-hop quote using Integral QuoterV2 as fallback
    const tokenIn = currencyIn instanceof NATIVE ? (CONTRACTS.wrappedNative[chainId] as Address) : currencyIn.address
    const tokenOut = currencyOut instanceof NATIVE ? (CONTRACTS.wrappedNative[chainId] as Address) : currencyOut.address

    try {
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
    } catch (fallbackError) {
      console.error('Integral single-hop quoter error:', fallbackError)
      return null
    }
  } catch (error) {
    console.error('Integral quote error:', error)
    return null
  }
}

// Clear cache periodically to prevent memory leaks
setInterval(() => {
  const now = Date.now()
  for (const [key, value] of poolsCache.entries()) {
    if (now - value.timestamp > CACHE_DURATION * 2) {
      poolsCache.delete(key)
    }
  }
}, 300_000) // Clean up every 5 minutes
