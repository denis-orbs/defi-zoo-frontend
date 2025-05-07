import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import BigNumber from 'bignumber.js'
import { useMemo } from 'react'
import { Address } from 'viem'
import { useAccount, useChainId, useGasPrice } from 'wagmi'

import { CONTRACTS, SupportedChainIds } from '@/config'
import { CHAIN_QUOTE_SOURCES, QuoteSource } from '@/config/routing'
import { useCurrency } from '@/hooks/fusion/Tokens'
import { useAllV3Routes } from '@/hooks/fusion/useAllV3Routes'
import { useV1Routes } from '@/hooks/v1/useV1Routes'
import { fetchPrice } from '@/lib/helper'
import { Currency, CurrencyAmount } from '@/lib/sdk'
import { trackSwap } from '@/lib/tracking/tracking'
import { Asset } from '@/state/assets'
import { useApproveToken, useAssets } from '@/state/assets/hooks'
import { wrapNativeToken } from '@/state/assets/mutations'
import { checkTokenAllowance } from '@/state/assets/queries'
import { QuoteReponse } from '@/state/quotes/types'
import { useQuoteSourceSettings } from '@/stateV1/settings/hooks'

import {
  executeFusionSwap,
  executeKyberSwap,
  executeLiquidityHubSwap,
  executeOdosSwap,
  executeOpenOceanSwap,
  executeV1Swap,
} from './mutations'
import {
  fetchKyberQuote,
  fetchLiquidityHubQuote,
  fetchOdosQuote,
  fetchOpenOceanQuote,
  fetchV1Quote,
  fetchV3Quote,
} from './queries'

const QUOTE_CONFIG: Record<QuoteSource, { queryFn: any; mutationFn: any; router: Record<SupportedChainIds, string> }> =
  {
    [QuoteSource.KYBER]: {
      queryFn: fetchKyberQuote,
      mutationFn: executeKyberSwap,
      router: CONTRACTS.kyberRouter,
    },
    [QuoteSource.ODOS]: {
      queryFn: fetchOdosQuote,
      mutationFn: executeOdosSwap,
      router: CONTRACTS.odosRouter,
    },
    [QuoteSource.OPENOCEAN]: {
      queryFn: fetchOpenOceanQuote,
      mutationFn: executeOpenOceanSwap,
      router: CONTRACTS.openOceanRouter,
    },
    [QuoteSource.FUSION]: {
      queryFn: fetchV3Quote,
      mutationFn: executeFusionSwap,
      router: CONTRACTS.fusionRouter,
    },
    [QuoteSource.V1]: {
      queryFn: fetchV1Quote,
      mutationFn: executeV1Swap,
      router: CONTRACTS.solidlyRouter,
    },
    [QuoteSource.LIQUIDITY_HUB]: {
      queryFn: fetchLiquidityHubQuote,
      mutationFn: executeLiquidityHubSwap,
      router: CONTRACTS.liquidityHubRouter,
    },
  }

/**
 * @file Quote Handling System
 * @description This file implements a sophisticated quote aggregation system that fetches and compares quotes
 * from multiple DEX aggregators and AMMs to find the best possible swap rate.
 */

/**
 * @function useBestQuote
 * @description Main hook for fetching and comparing quotes from multiple sources
 *
 * @param {Object} props - Quote request parameters
 * @param {CurrencyAmount<Currency>} props.amountIn - Amount of input token
 * @param {Asset} props.assetIn - Input token asset details
 * @param {Asset} props.assetOut - Output token asset details
 * @param {string} props.fromAmount - Input amount as string
 * @param {number} props.slippage - Allowed slippage percentage
 * @param {boolean} props.multihop - Whether to allow multi-hop routes
 *
 * @returns {UseQueryResult<QuoteResponse | null>} Query result containing the best quote
 *
 * @flow
 * 1. Validates input parameters and chain configuration
 * 2. Fetches quotes from all enabled sources in parallel
 * 3. Each quote request has a 3-second timeout
 * 4. Filters out failed or timed-out quotes
 * 5. Compares valid quotes to find the best rate
 * 6. Auto-refreshes every 10 seconds
 *
 * @example
 * const { data: bestQuote, isLoading } = useBestQuote({
 *   amountIn: parsedAmount,
 *   assetIn: tokenIn,
 *   assetOut: tokenOut,
 *   fromAmount: "1000000000000000000",
 *   slippage: 0.5,
 *   multihop: true
 * })
 */

/**
 * @typedef {Object} QuoteResponse
 * @property {QuoteSource} quoteSource - Source of the quote (e.g., "Fusion", "V1", "Odos")
 * @property {string} outputAmount - Expected output amount
 * @property {string} minimumAmountOut - Minimum output with slippage
 * @property {string} priceImpact - Expected price impact
 * @property {string} [fee] - Optional fee information
 * @property {string} [routeImage] - Optional route visualization URL
 * @property {Route[]} [routes] - Optional detailed routing information
 * @property {Object} trade - Trade execution details
 */

/**
 * @typedef {Object} Route
 * @property {number} percentage - Percentage of swap through this route
 * @property {RouteHop[]} path - Sequence of hops in the route
 */

/**
 * @typedef {Object} RouteHop
 * @property {string} tokenIn - Input token address for this hop
 * @property {string} tokenOut - Output token address for this hop
 * @property {number} percentage - Percentage of swap through this hop
 */

/**
 * @internal
 * @function withTimeout
 * Creates a promise that rejects if not resolved within specified timeout
 *
 * @param {Promise<any>} promise - Original promise to wrap with timeout
 * @param {number} timeout - Timeout in milliseconds
 * @returns {Promise<any>} Promise with timeout
 */

/**
 * @internal
 * Quote Processing Pipeline:
 * 1. Input Validation
 *    - Checks for valid currencies, amounts, and chain configuration
 *    - Verifies at least one quote source is enabled
 *
 * 2. Quote Collection
 *    - Maps over enabled sources (configured in settings)
 *    - Each source gets its own promise with timeout
 *    - Failed requests return null instead of throwing
 *
 * 3. Quote Comparison
 *    - Filters out null responses
 *    - Compares output amounts using BigNumber
 *    - Returns quote with highest output amount
 *
 * 4. Auto-Refresh
 *    - Quotes refresh every 10 seconds
 *    - Keeps prices current in volatile markets
 */

/**
 * @note Error Handling
 * The system is designed to be resilient:
 * - Individual quote failures don't affect other sources
 * - Timeouts prevent hanging on slow responses
 * - All errors are caught and handled gracefully
 * - Returns null only if all sources fail
 */

/**
 * @note Configuration
 * Quote sources are configured in settings and can be:
 * - Enabled/disabled by users
 * - Chain-specific
 * - Timeout after 3 seconds
 * Each source must implement standard interface for consistency
 */

/**
 * @see Related Files
 * - src/config/routing.ts - Quote source configuration
 * - src/state/quotes/types.ts - Type definitions
 * - src/state/settings/hooks.ts - Quote source settings
 */

/**
 * Helper function to handle Liquidity Hub quote with V3 routes
 * This keeps the code cleaner and separates the LH-specific logic
 */
const getLiquidityHubQuote = async ({
  props,
  account,
  chainId,
  gasPrice,
  v3Routes,
  v1Routes,
  currencyIn,
  currencyOut,
  signal,
}: {
  props: any
  account: string | undefined
  chainId: SupportedChainIds
  gasPrice: string | undefined
  v3Routes: any[]
  v1Routes: any[]
  currencyIn: Currency | undefined
  currencyOut: Currency | undefined
  signal: AbortSignal
}) => {
  // Helper function to create a promise with timeout
  const withTimeout = (promise: Promise<any>, timeout: number) =>
    Promise.race([
      promise,
      new Promise((_, reject) => {
        setTimeout(() => {
          reject(new Error('Quote request timeout'))
        }, timeout)
      }),
    ])

  // Get the V3 quote first (fastest quote source)
  let v3Quote = null
  try {
    v3Quote = await withTimeout(
      fetchV3Quote({
        ...props,
        account,
        chainId,
        gasPrice: gasPrice?.toString(),
        v3Routes,
        v1Routes,
        currencyIn,
        currencyOut,
        currencyInUsdPrice: props?.assetIn?.price?.toString(),
        currencyOutUsdPrice: props?.assetOut?.price?.toString(),
      }).catch(() => null),
      2000,
    ).catch(() => null)
  } catch {
    v3Quote = null
    return null
  }

  // Now get the Liquidity Hub quote with the V3 quote
  try {
    if (!v3Quote) {
      return null
    }
    const liquidityHubQuote = await withTimeout(
      fetchLiquidityHubQuote({
        ...props,
        account,
        chainId,
        currencyIn,
        currencyOut,
        currencyInUsdPrice: props?.assetIn?.price?.toString(),
        currencyOutUsdPrice: props?.assetOut?.price?.toString(),
        bestQuote: v3Quote,
        signal,
      }).catch(() => null),
      4000,
    ).catch(() => null)
    return liquidityHubQuote
  } catch {
    return null
  }
}

export const useBestQuote = (props: {
  amountIn: CurrencyAmount<Currency> | undefined
  assetIn: Asset | undefined
  assetOut: Asset | undefined
  fromAmount: string
  slippage: number
  multihop?: boolean
  skip?: boolean
}) => {
  const chainId = useChainId() as SupportedChainIds
  const { address: account } = useAccount()
  const { data: gasPrice } = useGasPrice()
  const currencyIn = useCurrency(props.assetIn ? props.assetIn.address : undefined)
  const currencyOut = useCurrency(props.assetOut ? props.assetOut.address : undefined)

  const needsV3Routes = useMemo(
    () =>
      CHAIN_QUOTE_SOURCES[chainId]?.some(
        source =>
          (source.source === QuoteSource.FUSION || source.source === QuoteSource.LIQUIDITY_HUB) && source.enabled,
      ),
    [chainId],
  )

  // Check if this chain needs v1 routes
  const needsV1Routes = useMemo(
    () => CHAIN_QUOTE_SOURCES[chainId]?.some(source => source.source === QuoteSource.V1 && source.enabled),
    [chainId],
  )

  // Only get routes if needed for this chain
  const { routes: v3Routes = [] } = useAllV3Routes(
    needsV3Routes ? currencyIn : undefined,
    needsV3Routes ? currencyOut : undefined,
  )

  const v1Routes = useV1Routes(
    needsV1Routes ? props.amountIn : undefined,
    needsV1Routes ? currencyOut : undefined,
    props.multihop,
  )

  const { enabledSources } = useQuoteSourceSettings()
  const quoteSources = enabledSources ?? CHAIN_QUOTE_SOURCES[chainId].filter(s => s.enabled).map(s => s.source)
  console.log('quoteSources', quoteSources)

  return useQuery<QuoteReponse | null>({
    queryKey: [
      'configuredQuote',
      chainId,
      props?.fromAmount,
      currencyIn?.wrapped?.address ?? 'NATIVE',
      currencyOut?.wrapped?.address ?? 'NATIVE',
    ],
    queryFn: async ({ signal }) => {
      console.log('quoteSources', quoteSources)
      // Helper function to create a promise with timeout
      const withTimeout = (promise: Promise<any>, timeout: number) =>
        Promise.race([
          promise,
          new Promise((_, reject) => {
            setTimeout(() => {
              reject(new Error('Quote request timeout'))
            }, timeout)
          }),
        ])

      const sourcesToQuery = [...(quoteSources || [])]
      const needsLiquidityHub = sourcesToQuery.includes(QuoteSource.LIQUIDITY_HUB)

      console.log('needsLiquidityHub', needsLiquidityHub)
      console.log('sourcesToQuery', sourcesToQuery)

      // Remove LH from the standard query process if it's enabled
      const filteredSources = needsLiquidityHub
        ? sourcesToQuery.filter(source => source !== QuoteSource.LIQUIDITY_HUB)
        : sourcesToQuery

      // Standard query promises for all sources except LH
      const queryPromises = filteredSources.map(source => {
        const config = QUOTE_CONFIG[source]
        if (!config) return Promise.resolve(null)

        return withTimeout(
          config
            .queryFn({
              ...props,
              account,
              chainId,
              gasPrice: gasPrice?.toString(),
              v3Routes,
              v1Routes,
              currencyIn,
              currencyOut,
              currencyInUsdPrice: props?.assetIn?.price?.toString(),
              currencyOutUsdPrice: props?.assetOut?.price?.toString(),
            })
            .catch(() => null),
          3000, // 3 seconds timeout
        ).catch(() => null)
      })

      // Add the LH promise if needed
      if (needsLiquidityHub) {
        queryPromises.push(
          getLiquidityHubQuote({
            props,
            account,
            chainId,
            gasPrice: gasPrice?.toString(),
            v3Routes,
            v1Routes,
            currencyIn,
            currencyOut,
            signal,
          }),
        )
      }

      const quotes = await Promise.all(queryPromises)
      const validQuotes = quotes.filter(quote => quote !== null)

      if (validQuotes.length === 0) return null

      // Find the best quote from all sources
      return validQuotes.reduce((best, current) => {
        if (!best) return current
        return new BigNumber(current.outputAmount).gt(best.outputAmount) ? current : best
      })
    },
    enabled: !!(
      !props.skip &&
      currencyIn &&
      currencyOut &&
      props?.fromAmount &&
      chainId &&
      // TODO: uncomment gas price eventually
      // gasPrice &&
      CHAIN_QUOTE_SOURCES[chainId]?.length > 0
    ),
    refetchInterval: 10000,
  })
}

export const useSwap = () => {
  const { address: account } = useAccount()
  const { mutateAsync: approve } = useApproveToken()
  const queryClient = useQueryClient()
  const { data: baseAssets } = useAssets()

  return useMutation({
    mutationFn: async ({
      trade,
      source,
      chainId,
      allowedSlippage,
      deadline,
    }: {
      trade: any // TODO: Add proper trade type
      source: QuoteSource
      chainId: number
      allowedSlippage: number
      deadline: number
    }) => {
      if (source === QuoteSource.LIQUIDITY_HUB && trade.inputAmount.currency.isNative) {
        // liquidity hub dont support native input
        await wrapNativeToken({
          amountWei: trade.inputAmount.quotient.toString(),
          chainId,
        })
      }
      const currency =
        source === QuoteSource.LIQUIDITY_HUB ? trade.inputAmount.currency.wrapped : trade.inputAmount.currency
      // Check allowance only for non-native tokens
      if (!currency.isNative) {
        const hasAllowance = await checkTokenAllowance({
          tokenAddress: currency.address as Address,
          owner: account,
          spender: QUOTE_CONFIG[source].router[chainId],
          amount: trade.inputAmount.quotient.toString(),
        })

        if (!hasAllowance) {
          await approve({
            tokenAddress: currency.address as Address,
            spender: QUOTE_CONFIG[source].router[chainId],
            amount: trade.inputAmount.quotient.toString(),
            symbol: trade.inputAmount.currency.symbol,
          })
        }
      }

      const config = QUOTE_CONFIG[source]
      if (!config || !config.mutationFn) {
        throw new Error(`Unsupported swap type: ${source}`)
      }

      const receipt = await config.mutationFn({
        trade,
        account,
        allowedSlippage,
        deadline,
        chainId,
      })

      const toAssetPrice = await fetchPrice(
        trade.outputAmount.currency.address ?? trade.outputAmount.currency.wrapped.address,
        baseAssets,
      )
      trackSwap({
        receipt,
        trade,
        toAssetPrice,
        router: source,
        chainId,
        userAddress: account,
        contract: config.router[chainId],
      })

      return receipt
    },
    onSuccess: () => {
      // Invalidate assets and userBalances queries after successful swap
      queryClient.invalidateQueries({ queryKey: ['userBalances'] })
      queryClient.invalidateQueries({ queryKey: ['configuredQuote'] })
    },
  })
}
