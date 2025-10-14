import { Percent as AlgebraPercent, SwapRouter as AlgebraSwapRouter } from '@cryptoalgebra/custom-pools-sdk'
import { _TypedDataEncoder } from '@ethersproject/hash'
import { constructSDK, Quote } from '@orbs-network/liquidity-hub-sdk'
import { getPublicClient, waitForTransactionReceipt } from '@wagmi/core'
import { Address, encodeFunctionData, parseUnits, zeroAddress } from 'viem'

import { CONTRACTS } from '@/config'
import { FeatureFlag, isFeatureEnabled } from '@/config/featureFlag'
import { AGGREGATOR_CONFIG } from '@/config/routing'
import { TAX_ASSETS, WRAPPED_NATIVE } from '@/config/tokens'
import { routerAbi } from '@/constant/abi'
import { fusionRouterAbi } from '@/constant/abi/fusion'
import { signCall } from '@/lib/contractActions'
import { isZero } from '@/lib/fusion'
import { SwapRouter as FusionSwapRouter } from '@/lib/fusion/entities/swapRouter'
import swapErrorToUserReadableMessage from '@/lib/fusion/swapErrorToUserReadableMessage'
import { JSBI, Percent, TradeType } from '@/lib/sdk'
import { wagmiConfig } from '@/lib/wagmi'
import {
  initializeTransaction,
  sendAndWatchTransaction,
  Transaction,
  updateTransactionState,
} from '@/state/transactions'

/**
 * Executes a swap using the Fusion router
 * Handles gas estimation and error handling for both FOT and non-FOT trades
 * @param trade Trade details including execution data
 * @param account User's address
 * @param allowedSlippage Slippage tolerance in percentage
 * @param deadline Transaction deadline in minutes
 * @param chainId Current chain ID
 */
export const executeFusionSwap = async ({ trade, account, allowedSlippage, deadline, chainId }) => {
  const timestamp = Math.floor(new Date().getTime() / 1000) + deadline * 60
  const routerAddress = CONTRACTS.fusionRouter[chainId]
  const publicClient = getPublicClient(wagmiConfig)

  // Convert allowedSlippage to Percent object
  const slippageTolerance = new Percent(JSBI.BigInt(allowedSlippage * 100), JSBI.BigInt(10000))

  // Generate swap calls
  const swapCalls = []
  swapCalls.push(
    FusionSwapRouter.swapCallParameters(trade.executionData, {
      feeOnTransfer: false,
      recipient: account,
      slippageTolerance,
      deadline: timestamp.toString(),
    }),
  )

  if (trade.tradeType === TradeType.EXACT_INPUT) {
    swapCalls.push(
      FusionSwapRouter.swapCallParameters(trade.executionData, {
        feeOnTransfer: true,
        recipient: account,
        slippageTolerance,
        deadline: timestamp.toString(),
      }),
    )
  }

  // Estimate gas for all possible paths
  const estimatedCalls = await Promise.all(
    swapCalls.map(async ({ calldata, value }) => {
      const tx = {
        account,
        to: routerAddress,
        data: calldata,
        ...(value && !isZero(value) ? { value } : {}),
      }

      try {
        const gasEstimate = await publicClient.estimateGas(tx)
        return { calldata, value, gasEstimate }
      } catch (gasError) {
        console.debug('Gas estimate failed, trying eth_call to extract error')

        try {
          await publicClient.call(tx)
          console.debug('Unexpected successful call after failed estimate gas', gasError)
          return {
            calldata,
            value,
            error: new Error('Unexpected issue with estimating the gas. Please try again.'),
          }
        } catch (callError) {
          console.debug('Call threw error', callError)
          return {
            calldata,
            value,
            error: new Error(swapErrorToUserReadableMessage(callError)),
          }
        }
      }
    }),
  )

  // Find best call option
  let bestCallOption = estimatedCalls.find(
    (el, ix, list) => 'gasEstimate' in el && (ix === list.length - 1 || 'gasEstimate' in list[ix + 1]),
  )

  if (!bestCallOption) {
    const errorCalls = estimatedCalls.filter(call => 'error' in call)
    if (errorCalls.length > 0) throw errorCalls[errorCalls.length - 1].error
    const firstNoErrorCall = estimatedCalls.find(call => !('error' in call))
    if (!firstNoErrorCall) throw new Error('Unexpected error. Could not estimate gas for the swap.')
    bestCallOption = firstNoErrorCall
  }

  // Execute the swap using the raw calldata
  const receipt = await sendAndWatchTransaction({
    account,
    to: routerAddress,
    data: bestCallOption.calldata,
    value: bestCallOption.value && !isZero(bestCallOption.value) ? bestCallOption.value : undefined,
    title: 'Fusion Swap',
    description: `Swapping ${trade.inputAmount.toSignificant()} ${trade.inputAmount.currency.symbol} for ${trade.outputAmount.toSignificant()} ${trade.outputAmount.currency.symbol}`,
  })

  return receipt
}

/**
 * Executes a swap using the Algebra Integral router
 * Supports SmartRouter calldata or falls back to single-hop exactInputSingle
 */
export const executeIntegralSwap = async ({ trade, account, allowedSlippage, deadline, chainId }) => {
  if (!isFeatureEnabled(chainId, FeatureFlag.AlgebraIntegral)) {
    throw new Error('Integral feature disabled for this chain')
  }

  const routerAddress = CONTRACTS.algebraIntegralRouter[chainId]
  const timestamp = Math.floor(new Date().getTime() / 1000) + deadline * 60

  // TODO: Move this to quoter
  // New: IntegralLite path - build calldata at execution time from Algebra Trade
  if (trade?.executionData?.kind === 'integral-lite' && trade.executionData.algebraTrade) {
    const publicClient = getPublicClient(wagmiConfig)
    const slippageTolerance = new AlgebraPercent(JSBI.BigInt(allowedSlippage * 100), JSBI.BigInt(10000))

    const wrappedNativeAddress = WRAPPED_NATIVE[chainId]?.address?.toLowerCase()
    const inputCurrency = trade.inputAmount.currency
    const outputCurrency = trade.outputAmount.currency

    const isInputNative =
      inputCurrency.isNative && (!inputCurrency.address || inputCurrency.address.toLowerCase() !== wrappedNativeAddress)

    const isOutputNative =
      outputCurrency.isNative &&
      (!outputCurrency.address || outputCurrency.address.toLowerCase() !== wrappedNativeAddress)

    const ethValue = isInputNative ? BigInt(trade.inputAmount.quotient.toString()) : undefined

    // Build candidate calls (feeOnTransfer false and true for EXACT_INPUT)
    const swapMethods = [] as { calldata: `0x${string}` | `0x${string}`[]; value?: bigint }[]
    const baseParams = {
      recipient: isOutputNative ? routerAddress : account,
      slippageTolerance,
      // Align with reference: pass deadline as ms timestamp
      deadline: Date.now() + deadline * 60 * 1000,
    }
    swapMethods.push(
      AlgebraSwapRouter.swapCallParameters(trade.executionData.algebraTrade, {
        ...baseParams,
        feeOnTransfer: false,
      }) as any,
    )
    if (trade.executionData.algebraTrade.tradeType === TradeType.EXACT_INPUT) {
      swapMethods.push(
        AlgebraSwapRouter.swapCallParameters(trade.executionData.algebraTrade, {
          ...baseParams,
          feeOnTransfer: true,
        }) as any,
      )
    }

    // Ensure calldata is an array for multicall
    const candidates = swapMethods.map(({ calldata, value }) => {
      let calldataArray = (Array.isArray(calldata) ? calldata : [calldata]) as `0x${string}`[]

      if (isOutputNative) {
        const unwrapCalldata = encodeFunctionData({
          abi: [
            {
              type: 'function',
              name: 'unwrapWNativeToken',
              stateMutability: 'payable',
              inputs: [
                { name: 'amountMinimum', type: 'uint256' },
                { name: 'recipient', type: 'address' },
              ],
              outputs: [],
            },
          ] as any,
          functionName: 'unwrapWNativeToken',
          args: [0n, account],
        })
        calldataArray = [...calldataArray, unwrapCalldata]
      }

      return {
        calldataArray,
        value:
          ethValue !== undefined
            ? ethValue
            : value
              ? typeof value === 'bigint'
                ? value
                : BigInt(value as any)
              : undefined,
      }
    })
    // Estimate gas for each candidate using contract multicall
    const estimations = await Promise.all(
      candidates.map(async c => {
        try {
          const gasEstimate = await publicClient.estimateContractGas({
            address: routerAddress,
            abi: fusionRouterAbi,
            functionName: 'multicall',
            args: [c.calldataArray],
            account,
            value: c.value && !isZero(c.value) ? c.value : undefined,
          })
          return { ...c, gasEstimate }
        } catch (e) {
          return { ...c, error: new Error(swapErrorToUserReadableMessage(e)) }
        }
      }),
    )

    const successful = estimations.filter(x => 'gasEstimate' in x) as Array<
      (typeof candidates)[number] & { gasEstimate: bigint }
    >
    if (successful.length === 0) {
      const errorCalls = estimations.filter(x => 'error' in x)
      if (errorCalls.length > 0) throw (errorCalls[errorCalls.length - 1] as any).error
      throw new Error('Unexpected error. Could not estimate gas for the swap.')
    }
    const best = successful.reduce((a, b) => (a.gasEstimate < b.gasEstimate ? a : b))

    // Encode multicall with best candidate
    const data = encodeFunctionData({
      abi: fusionRouterAbi,
      functionName: 'multicall',
      args: [best.calldataArray],
    })

    const receipt = await sendAndWatchTransaction({
      account,
      to: routerAddress,
      data,
      value: ethValue !== undefined ? ethValue : best.value && !isZero(best.value) ? best.value : undefined,
      title: 'Integral Swap',
      description: `Swapping ${trade.inputAmount.toSignificant()} ${trade.inputAmount.currency.symbol} for ${trade.outputAmount.toSignificant()} ${trade.outputAmount.currency.symbol}`,
    })

    return receipt
  }

  // If SmartRouter provided prepared calldata, use it directly
  if (trade?.executionData?.kind === 'integral-smart-router' && trade.executionData.calldata) {
    const receipt = await sendAndWatchTransaction({
      account,
      to: routerAddress,
      data: trade.executionData.calldata,
      value: trade.inputAmount.currency.isNative ? trade.inputAmount.quotient : undefined,
      title: 'Integral Smart Swap',
      description: `Swapping ${trade.inputAmount.toSignificant()} ${trade.inputAmount.currency.symbol} for ${trade.outputAmount.toSignificant()} ${trade.outputAmount.currency.symbol}`,
    })

    return receipt
  }

  // Fallback: Construct calldata for a simple exactInputSingle-like swap via router multicall
  const { tokenIn, tokenOut, amountIn, minAmountOut } = trade.executionData || {}
  if (!tokenIn || !tokenOut || !amountIn || !minAmountOut) {
    throw new Error('Invalid Integral trade payload')
  }

  const amountInWei = BigInt(amountIn)
  const minOutWei = parseUnits(minAmountOut, trade.outputAmount.currency.decimals)

  const calldata = encodeFunctionData({
    abi: fusionRouterAbi,
    functionName: 'multicall',
    args: [
      [
        encodeFunctionData({
          abi: [
            {
              type: 'function',
              name: 'exactInputSingle',
              stateMutability: 'payable',
              inputs: [
                {
                  name: 'params',
                  type: 'tuple',
                  components: [
                    { name: 'tokenIn', type: 'address' },
                    { name: 'tokenOut', type: 'address' },
                    { name: 'deployer', type: 'address' },
                    { name: 'recipient', type: 'address' },
                    { name: 'deadline', type: 'uint256' },
                    { name: 'amountIn', type: 'uint256' },
                    { name: 'amountOutMinimum', type: 'uint256' },
                    { name: 'limitSqrtPrice', type: 'uint160' },
                  ],
                },
              ],
              outputs: [{ name: 'amountOut', type: 'uint256' }],
            },
          ] as any,
          functionName: 'exactInputSingle',
          args: [
            {
              tokenIn,
              tokenOut,
              deployer: zeroAddress,
              recipient: account,
              deadline: BigInt(timestamp),
              amountIn: amountInWei,
              amountOutMinimum: minOutWei,
              limitSqrtPrice: 0n,
            },
          ],
        }),
      ],
    ],
  })

  const receipt = await sendAndWatchTransaction({
    account,
    to: routerAddress,
    data: calldata,
    value: trade.inputAmount.currency.isNative ? trade.inputAmount.quotient : undefined,
    title: 'Integral Swap',
    description: `Swapping ${trade.inputAmount.toSignificant()} ${trade.inputAmount.currency.symbol} for ${trade.outputAmount.toSignificant()} ${trade.outputAmount.currency.symbol}`,
  })

  return receipt
}

/**
 * Executes a swap using the Solidly V1 router
 * Handles tax token detection and appropriate function selection
 * @param trade Trade details including execution data
 * @param account User's address
 * @param deadline Transaction deadline in minutes
 * @param chainId Current chain ID
 */
export const executeV1Swap = async ({ trade, account, deadline, chainId }) => {
  const timestamp = Math.floor(new Date().getTime() / 1000) + deadline * 60
  const routerAddress = CONTRACTS.solidlyRouter[chainId]

  // Determine the function name based on token types and tax status
  const getFunctionName = () => {
    const inputCurrency = trade.inputAmount.currency
    const outputCurrency = trade.outputAmount.currency
    const hasTaxToken = [inputCurrency.address, outputCurrency.address].some(
      addr => addr && TAX_ASSETS?.[chainId]?.includes(addr.toLowerCase()),
    )

    if (inputCurrency.isNative) {
      return hasTaxToken ? 'swapExactETHForTokensSupportingFeeOnTransferTokens' : 'swapExactETHForTokens'
    }

    if (outputCurrency.isNative) {
      return hasTaxToken ? 'swapExactTokensForETHSupportingFeeOnTransferTokens' : 'swapExactTokensForETH'
    }

    return hasTaxToken ? 'swapExactTokensForTokensSupportingFeeOnTransferTokens' : 'swapExactTokensForTokens'
  }

  // Prepare swap parameters
  const functionName = getFunctionName()
  const amountIn = trade.inputAmount.quotient.toString()
  // Convert the decimal string to wei
  const amountOut = parseUnits(trade.minimumAmountOut, trade.outputAmount.currency.decimals).toString()

  // Build parameters based on function type
  const getParameters = () => {
    // Convert route to array of addresses
    const baseParams = [amountOut, trade.executionData, account, timestamp.toString()]

    if (!trade.inputAmount.currency.isNative) {
      return [amountIn, ...baseParams]
    }

    return baseParams
  }

  const params = getParameters()
  const value = trade.inputAmount.currency.isNative ? amountIn : '0'

  // Remove unused tx variable and directly execute swap
  try {
    const receipt = await sendAndWatchTransaction({
      account,
      to: routerAddress,
      data: encodeFunctionData({
        abi: routerAbi,
        functionName,
        args: params as any,
      }),
      value: value !== '0' ? value : undefined,
      title: 'V1 Swap',
      description: `Swapping ${trade.inputAmount.toSignificant()} ${trade.inputAmount.currency.symbol} for ${trade.outputAmount.toSignificant()} ${trade.outputAmount.currency.symbol}`,
    })

    return receipt
  } catch (error) {
    console.error('V1 swap failed:', error)
    throw new Error(swapErrorToUserReadableMessage(error))
  }
}

/**
 * Executes a swap using the OpenOcean router
 * Uses pre-built execution data from OpenOcean API
 * @param trade Trade details including execution data
 * @param account User's address
 * @param chainId Current chain ID
 */
export const executeOpenOceanSwap = async ({
  trade,
  account,
  chainId,
}: {
  trade: any
  account: Address
  chainId: number
}) => {
  const receipt = await sendAndWatchTransaction({
    account,
    to: CONTRACTS.openOceanRouter[chainId],
    data: trade.executionData,
    value: trade.value && !isZero(trade.value) ? trade.value : undefined,
    title: 'OpenOcean Swap',
    description: `Swapping ${trade.inputAmount.toSignificant()} ${trade.inputAmount.currency.symbol} for ${trade.outputAmount.toSignificant()} ${trade.outputAmount.currency.symbol}`,
  })

  return receipt
}

/**
 * Executes a swap using the KyberSwap router
 * Handles route building through Kyber's API
 * @param trade Trade details including execution data
 * @param account User's address
 * @param allowedSlippage Slippage tolerance in percentage
 * @param chainId Current chain ID
 */
export const executeKyberSwap = async ({ trade, account, allowedSlippage, chainId }) => {
  const config = AGGREGATOR_CONFIG[chainId]?.KYBER
  if (!config) {
    throw new Error(`KyberSwap not configured for chain ${chainId}`)
  }

  // Build the swap route using Kyber's API
  const buildPayload = {
    routeSummary: trade.executionData,
    sender: account,
    recipient: account,
    slippageTolerance: allowedSlippage * 100, // Convert to basis points
  }

  const response = await fetch(`${config.API}/route/build`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(buildPayload),
  })

  if (!response.ok) {
    throw new Error('Failed to build KyberSwap route')
  }

  const { data } = await response.json()

  // Execute the swap using the built route data
  const receipt = await sendAndWatchTransaction({
    account,
    to: CONTRACTS.kyberRouter[chainId],
    data: data.data,
    value: trade.inputAmount.currency.isNative ? trade.inputAmount.quotient : undefined,
    title: 'KyberSwap Swap',
    description: `Swapping ${trade.inputAmount.toSignificant()} ${trade.inputAmount.currency.symbol} for ${trade.outputAmount.toSignificant()} ${trade.outputAmount.currency.symbol}`,
  })

  return receipt
}

/**
 * Executes a swap using the Odos router
 * Handles route assembly through Odos's API
 * @param trade Trade details including execution data
 * @param account User's address
 * @param chainId Current chain ID
 */
export const executeOdosSwap = async ({
  trade,
  account,
  chainId,
}: {
  trade: any
  account: Address
  chainId: number
}) => {
  const config = AGGREGATOR_CONFIG[chainId]?.ODOS
  if (!config) {
    throw new Error(`Odos not configured for chain ${chainId}`)
  }

  // Build the swap route using Odos's API
  const assembleRequestBody = {
    userAddr: account,
    pathId: trade.executionData, // From the quote response
    simulate: true, // For gas estimation
  }

  const assembleUrl = config.ASSEMBLE_API

  const response = await fetch(assembleUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(assembleRequestBody),
  })

  if (!response.ok) {
    throw new Error('Failed to assemble Odos route')
  }

  const assembledTransaction = await response.json()
  const { transaction } = assembledTransaction

  // Execute the swap using the assembled transaction data
  const receipt = await sendAndWatchTransaction({
    account,
    to: CONTRACTS.odosRouter[chainId],
    data: transaction.data,
    value: transaction.value && !isZero(transaction.value) ? transaction.value : undefined,
    title: 'Odos Swap',
    description: `Swapping ${trade.inputAmount.toSignificant()} ${trade.inputAmount.currency.symbol} for ${trade.outputAmount.toSignificant()} ${trade.outputAmount.currency.symbol}`,
  })

  return receipt
}

export const executeLiquidityHubSwap = async ({ trade, chainId }) => {
  const sdk = constructSDK({ partner: 'lynex', chainId })
  const quote = trade.executionData as Quote
  const transactionId = `sign-${Date.now()}`
  const title = 'Liquidity Hub Swap'
  const description = `Swapping ${trade.inputAmount.toSignificant()} ${trade.inputAmount.currency.symbol} for ${trade.outputAmount.toSignificant()} ${trade.outputAmount.currency.symbol}`
  const { handleError } = initializeTransaction({
    id: transactionId,
    method: 'sign',
    args: [],
    title,
    description,
  })
  const { eip712 } = quote
  try {
    const typedDataMessage = _TypedDataEncoder.getPayload(eip712.domain, eip712.types, eip712.message)

    const signature = await signCall(typedDataMessage)

    const txHash = await sdk.swap(quote, signature)

    if (!txHash) {
      throw new Error('Missing txHash')
    }

    const receipt = await waitForTransactionReceipt(wagmiConfig, {
      hash: txHash as `0x${string}`,
      chainId,
    })

    const pendingUpdate: Transaction = {
      hash: txHash as `0x${string}`,
      id: transactionId,
      status: 'confirmed',
      method: 'sign',
      args: [],
      title,
      description,
      timestamp: Date.now(),
    }

    updateTransactionState(transactionId, pendingUpdate)

    return receipt
  } catch (error) {
    console.error('Liquidity Hub swap error:', error)
    handleError(error)
    throw error
  }
}

/**
 * Executes a swap using the GlueX router
 * Uses two-phase approach: get quote with calldata, then execute
 * @param trade Trade details including execution data
 * @param account User's address
 * @param allowedSlippage Slippage tolerance in percentage
 * @param deadline Transaction deadline in minutes
 * @param chainId Current chain ID
 */
export const executeGluexSwap = async ({
  trade,
  account,
  chainId,
}: {
  trade: any
  account: Address
  chainId: number
}) => {
  const config = AGGREGATOR_CONFIG[chainId]?.GLUEX
  if (!config) {
    throw new Error(`GlueX not configured for chain ${chainId}`)
  }

  const quoteRequestBody = {
    ...trade.executionData,
    computeEstimate: true,
  }

  const response = await fetch(`${config.API}/quote`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': config.API_KEY,
    },
    body: JSON.stringify(quoteRequestBody),
  })

  if (!response.ok) {
    throw new Error(`Failed to get GlueX quote: ${response.status}`)
  }

  const responseData = await response.json()
  const quoteData = responseData.result

  if (quoteData.revert) {
    throw new Error('GlueX swap would revert')
  }

  if (!quoteData.calldata) {
    throw new Error('No calldata received from GlueX')
  }

  const receipt = await sendAndWatchTransaction({
    account,
    to: CONTRACTS.gluexRouter[chainId],
    data: quoteData.calldata,
    value: quoteData.value && !isZero(quoteData.value) ? quoteData.value : undefined,
    title: 'GlueX Swap',
    description: `Swapping ${trade.inputAmount.toSignificant()} ${trade.inputAmount.currency.symbol} for ${trade.outputAmount.toSignificant()} ${trade.outputAmount.currency.symbol}`,
  })

  return receipt
}
