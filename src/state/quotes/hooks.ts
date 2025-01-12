import { useMutation, useQuery } from '@tanstack/react-query'
import BigNumber from 'bignumber.js'
import { v4 as uuidv4 } from 'uuid'
import { Address, maxUint256 } from 'viem'
import { linea, zircuit } from 'viem/chains'
import { useAccount, useChainId, useGasPrice } from 'wagmi'

import { CONTRACTS, SupportedChainIds } from '@/config'
import { TXN_STATUS } from '@/constant'
import { useCurrency } from '@/hooks/fusion/Tokens'
import { useAllV3Routes } from '@/hooks/fusion/useAllV3Routes'
import { useV1Routes } from '@/hooks/v1/useV1Routes'
import { errorToast, successToast } from '@/lib/notify'
import { Currency, CurrencyAmount } from '@/lib/sdk'
import { Asset } from '@/state/assets'
import { useApproveToken } from '@/state/assets/hooks'
import { checkTokenAllowance } from '@/state/assets/queries'
import { QuoteReponse, QuoteSource } from '@/state/quotes/types'
import { useTxn } from '@/stateV1/transactions/hooks'

import { executeFusionSwap, executeKyberSwap, executeOdosSwap, executeOpenOceanSwap, executeV1Swap } from './mutations'
import { fetchKyberQuote, fetchOdosQuote, fetchOpenOceanQuote, fetchV1Quote, fetchV3Quote } from './queries'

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
  }

const CHAIN_QUOTE_SOURCES: Record<SupportedChainIds, QuoteSource[]> = {
  [linea.id]: [QuoteSource.OPENOCEAN, QuoteSource.ODOS, QuoteSource.KYBER, QuoteSource.FUSION],
  [zircuit.id]: [QuoteSource.FUSION, QuoteSource.V1],
}

export const useBestQuote = (props: {
  amountIn: CurrencyAmount<Currency> | undefined
  assetIn: Asset | undefined
  assetOut: Asset | undefined
  fromAmount: string
  slippage: number
  multihop?: boolean
}) => {
  const chainId = useChainId()
  const { address: account } = useAccount()
  const { data: gasPrice } = useGasPrice()
  const currencyIn = useCurrency(props.assetIn ? props.assetIn.address : undefined)
  const currencyOut = useCurrency(props.assetOut ? props.assetOut.address : undefined)

  console.log('enabledSources', CHAIN_QUOTE_SOURCES[chainId])
  console.log(
    CHAIN_QUOTE_SOURCES[chainId].includes(QuoteSource.FUSION),
    console.log(CHAIN_QUOTE_SOURCES[chainId].includes(QuoteSource.V1)),
  )

  console.log('props', props)

  const { routes: v3Routes } = useAllV3Routes(
    currencyIn,
    currencyOut,
    // CHAIN_QUOTE_SOURCES[chainId].includes(QuoteSource.FUSION),
  )
  const v1Routes = useV1Routes(
    props.amountIn,
    currencyOut,
    props.multihop,
    // CHAIN_QUOTE_SOURCES[chainId].includes(QuoteSource.V1),
  )

  return useQuery<QuoteReponse | null>({
    queryKey: [
      'configuredQuote',
      chainId,
      props?.fromAmount,
      currencyIn?.wrapped?.address ?? 'NATIVE',
      currencyOut?.wrapped?.address ?? 'NATIVE',
    ],
    queryFn: async () => {
      // Use enabledSources instead of CHAIN_QUOTE_SOURCES[chainId]
      const queryPromises = CHAIN_QUOTE_SOURCES[chainId]?.map(source => {
        const config = QUOTE_CONFIG[source]
        if (!config) return Promise.resolve(null) // Add null check for config

        return config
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
          .catch(() => null)
      })

      const quotes = await Promise.all(queryPromises)
      const validQuotes = quotes.filter(quote => quote !== null)

      if (validQuotes.length === 0) return null

      return validQuotes.reduce((best, current) => {
        if (!best) return current
        return new BigNumber(current.outputAmount).gt(best.outputAmount) ? current : best
      })
    },
    enabled: !!(
      currencyIn &&
      currencyOut &&
      props?.fromAmount &&
      chainId &&
      gasPrice &&
      CHAIN_QUOTE_SOURCES[chainId]?.length > 0 // Add check for enabled sources
    ),
    refetchInterval: 10000,
    placeholderData: null,
  })
}

export const useSwap = () => {
  const { startTxn, endTxn } = useTxn()
  const { address: account } = useAccount()
  const { mutateAsync: approve } = useApproveToken()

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
      const key = uuidv4()
      const swapuuid = uuidv4()

      try {
        // Check allowance only for non-native tokens
        if (!trade.inputAmount.currency.isNative) {
          const hasAllowance = await checkTokenAllowance({
            tokenAddress: trade.inputAmount.currency.address as Address,
            owner: account,
            spender: QUOTE_CONFIG[source].router[chainId],
            amount: trade.inputAmount.quotient.toString(),
          })

          if (!hasAllowance) {
            await approve({
              tokenAddress: trade.inputAmount.currency.address as Address,
              spender: QUOTE_CONFIG[source].router[chainId],
              amount: maxUint256.toString(),
              symbol: trade.inputAmount.currency.symbol,
            })
          }
        }

        startTxn({
          key,
          title: `Swap ${trade.inputAmount.currency.symbol} for ${trade.outputAmount.currency.symbol}`,
          transactions: {
            [swapuuid]: {
              desc: `Swap ${trade.inputAmount.currency.symbol} for ${trade.outputAmount.currency.symbol}`,
              status: TXN_STATUS.PENDING,
              hash: null,
            },
          },
        })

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

        endTxn({
          key,
          final: 'Swap Successful',
          link: '',
        })
        successToast(`Swap Successful ${source}`, receipt.transactionHash)

        return receipt
      } catch (error) {
        endTxn({
          key,
          final: 'Swap Failed',
          link: null,
        })
        errorToast('Swap Failed', error)
        throw error
      }
    },
  })
}
