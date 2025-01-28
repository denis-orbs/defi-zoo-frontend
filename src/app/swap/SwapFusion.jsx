'use client'

import BigNumber from 'bignumber.js'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useCallback, useMemo, useState } from 'react'
import { useChainId } from 'wagmi'

import { Alert } from '@/components/alert'
import Box from '@/components/box'
import { EmphasisButton, TextButton } from '@/components/buttons/Button'
import ConnectButton from '@/components/buttons/ConnectButton'
import { EmphasisIconButton } from '@/components/buttons/IconButton'
import NextImage from '@/components/image/NextImage'
import TokenInput from '@/components/input/TokenInput'
import { RouteVisualizer } from '@/components/routeVisualizer'
import Skeleton from '@/components/skeleton'
import Tabs from '@/components/tabs'
import { Paragraph, TextHeading } from '@/components/typography'
import { useCurrency } from '@/hooks/fusion/Tokens'
import useWallet from '@/hooks/useWallet'
import { tryParseAmount } from '@/lib/fusion'
import { formatAmount } from '@/lib/utils'
import ChartDexscreener from '@/modules/ChartDexscreener'
import TxnSettings from '@/modules/SettingsModal'
import { useBestQuote, useSwap } from '@/state/quotes/hooks'
import { QuoteSource } from '@/state/quotes/types'
import { Field } from '@/stateV1/fusion/actions'
import { useChartSettings, useSettings } from '@/stateV1/settings/hooks'
import { InfoIcon, RefreshIcon, SwitchVerticalIcon } from '@/svgs'

import WarningModal from './WarningModal'

export default function SwapFusion({
  fromAsset,
  toAsset,
  setFromAddress,
  setToAddress,
  isWrap,
  isUnwrap,
  onWrap,
  onUnwrap,
  wrapPending,
}) {
  const [typedValue, setTypedValue] = useState('')
  const [isWarning, setIsWarning] = useState(false)
  const { slippage, deadline } = useSettings()
  const { account } = useWallet()
  const currencyIn = useCurrency(fromAsset ? fromAsset.address : undefined)
  const currencyOut = useCurrency(toAsset ? toAsset.address : undefined)
  const chainId = useChainId()
  const t = useTranslations()
  const { showChart } = useChartSettings()

  const showWrap = useMemo(() => isWrap || isUnwrap, [isWrap, isUnwrap])

  const parsedAmount = tryParseAmount(typedValue, currencyIn ?? undefined)

  const {
    data: bestQuote,
    isLoading: loadingQuote,
    refetch,
  } = useBestQuote({
    assetIn: fromAsset,
    assetOut: toAsset,
    amountIn: parsedAmount,
    fromAmount: typedValue,
    slippage,
  })

  console.log('bestQuote', bestQuote)

  const { mutateAsync: swap, isPending: isSwapPending } = useSwap()

  const parsedAmounts = useMemo(
    () =>
      showWrap
        ? {
            [Field.CURRENCY_A]: parsedAmount,
            [Field.CURRENCY_B]: parsedAmount,
          }
        : {
            [Field.CURRENCY_A]: parsedAmount,
            [Field.CURRENCY_B]: bestQuote?.outputAmount
              ? tryParseAmount(bestQuote.outputAmount, currencyOut ?? undefined)
              : undefined,
          },
    [parsedAmount, showWrap, bestQuote?.outputAmount, currencyOut],
  )

  const formattedAmounts = useMemo(
    () => ({
      [Field.CURRENCY_A]: typedValue,
      [Field.CURRENCY_B]: showWrap
        ? (parsedAmounts[Field.CURRENCY_A]?.toExact() ?? '')
        : (bestQuote?.outputAmount ?? ''),
    }),
    [showWrap, parsedAmounts, typedValue, bestQuote?.outputAmount],
  )

  const btnMsg = useMemo(() => {
    if (!fromAsset || !toAsset) {
      return {
        isError: true,
        label: 'Select a token',
      }
    }

    if (!parsedAmount) {
      return {
        isError: true,
        label: 'Enter an amount',
      }
    }

    if (fromAsset.balance && fromAsset.balance.lt(parsedAmounts[Field.CURRENCY_A]?.toExact())) {
      return {
        isError: true,
        label: `Insufficient ${fromAsset.symbol} balance`,
      }
    }

    if (isWrap) {
      return {
        isError: false,
        label: 'Wrap',
      }
    }

    if (isUnwrap) {
      return {
        isError: false,
        label: 'Unwrap',
      }
    }

    if (loadingQuote) {
      return {
        isError: false,
        label: 'Fetching Quote...',
      }
    }

    if (!bestQuote) {
      return {
        isError: true,
        label: 'Insufficient liquidity for this trade',
      }
    }

    if (isSwapPending) {
      return {
        isError: false,
        label: 'Swapping...',
      }
    }

    return {
      isError: false,
      label: 'Swap',
    }
  }, [fromAsset, toAsset, parsedAmount, parsedAmounts, bestQuote, isSwapPending, loadingQuote, isWrap, isUnwrap])

  const onInputFieldChange = useCallback(val => {
    setTypedValue(val)
  }, [])

  const handlePercentageClick = useCallback(
    percentage => {
      const balance = fromAsset?.formattedBalance || '0'
      const amount = new BigNumber(balance).times(percentage)
      onInputFieldChange(amount.toString())
    },
    [fromAsset?.formattedBalance, onInputFieldChange],
  )

  const inputPercents = useMemo(
    () => [
      {
        label: '10%',
        onClickHandler: () => handlePercentageClick(0.1),
      },
      {
        label: '25%',
        onClickHandler: () => handlePercentageClick(0.25),
      },
      {
        label: '50%',
        onClickHandler: () => handlePercentageClick(0.5),
      },
      {
        label: 'Max',
        onClickHandler: () => handlePercentageClick(1),
      },
    ],
    [handlePercentageClick],
  )

  const onSwapClick = () => {
    if (parseFloat(bestQuote?.priceImpact) > 5) {
      setIsWarning(true)
    } else if (isWrap) {
      onWrap(parsedAmount?.toExact())
    } else if (isUnwrap) {
      onUnwrap(parsedAmount?.toExact())
    } else {
      if (!bestQuote) {
        console.error('No valid trade found')
        return
      }
      swap({
        trade: bestQuote?.trade,
        source: bestQuote?.quoteSource,
        account,
        chainId,
        allowedSlippage: slippage,
        deadline,
      })
    }
  }

  return (
    <>
      <Box className='w-full max-w-[480px]'>
        <div className='mb-3 flex items-center justify-between'>
          <h2>{t('Swap')}</h2>
          <div className='flex items-center gap-2'>
            {/* <Selection data={selections} /> */}
            <TxnSettings />
          </div>
        </div>
        <div className='my-3 flex flex-col items-end gap-2'>
          <Tabs data={inputPercents} />
          <div className='relative flex w-full flex-col items-end gap-2'>
            <TokenInput
              asset={fromAsset}
              setAsset={asset => setFromAddress(asset.address)}
              otherAsset={toAsset}
              setOtherAsset={asset => setToAddress(asset.address)}
              amount={formattedAmounts[Field.CURRENCY_A]}
              useFormattedAmount
              setAmount={val => {
                onInputFieldChange(val)
              }}
              autoFocus
            />
            <EmphasisIconButton
              className='absolute left-0 right-0 top-[84px] z-10 m-auto'
              Icon={SwitchVerticalIcon}
              onClick={() => {
                setFromAddress(toAsset.address)
                setToAddress(fromAsset.address)
              }}
            />
            <TokenInput
              asset={toAsset}
              setAsset={asset => setToAddress(asset.address)}
              otherAsset={fromAsset}
              setOtherAsset={asset => setFromAddress(asset.address)}
              amount={formattedAmounts[Field.CURRENCY_B]}
              useFormattedAmount
              disabled
            />
            {loadingQuote && <Skeleton className='mt-4 h-[76px] w-full' />}
          </div>
        </div>
        {bestQuote && !showWrap && (
          <div className='flex flex-col gap-2 py-3'>
            <div className='flex items-center justify-between'>
              <TextHeading>{t('Rate')}</TextHeading>
              <Paragraph>
                {`${bestQuote?.invertedRate} ${t('[symbolA] per [symbolB]', {
                  symbolA: fromAsset.symbol,
                  symbolB: toAsset.symbol,
                })}`}
              </Paragraph>
            </div>
            <div className='flex items-center justify-between'>
              <TextHeading>Minimum Received</TextHeading>
              <Paragraph>{new BigNumber(bestQuote?.minimumAmountOut ?? 0).toFixed(6)}</Paragraph>
            </div>
            {bestQuote?.priceImpact && (
              <>
                <div className='flex items-center justify-between'>
                  <TextHeading>{t('Price Impact')}</TextHeading>
                  <Paragraph>{bestQuote?.priceImpact}%</Paragraph>
                </div>
                {parseFloat(bestQuote?.priceImpact) > 5 && (
                  <Alert>
                    <InfoIcon className='h-4 w-4 stroke-error-600' />
                    <p>{t('Price impact too high')}</p>
                  </Alert>
                )}
              </>
            )}
          </div>
        )}
        {account ? (
          <EmphasisButton
            className='mt-3 w-full'
            isLoading={isSwapPending || loadingQuote}
            disabled={btnMsg.isError || wrapPending || isSwapPending || loadingQuote}
            onClick={onSwapClick}
          >
            {btnMsg.label}
          </EmphasisButton>
        ) : (
          <ConnectButton className='mt-3 w-full' />
        )}
      </Box>
      <div className='flex w-full max-w-[920px] flex-col gap-4'>
        {showChart && <ChartDexscreener assetIn={toAsset} assetOut={fromAsset} />}
        <Box className='flex flex-col gap-4'>
          <div className='flex justify-between' onClick={() => refetch()}>
            <TextHeading className='text-xl'>Order Routing</TextHeading>
            <TextButton className='text-xs' iconClassName='lg:h-4 lg:w-4' LeadingIcon={RefreshIcon}>
              Refresh Quote
            </TextButton>
          </div>
          {loadingQuote ? (
            <Skeleton className='h-[200px] w-full' />
          ) : (
            <div>
              <div className='flex items-center justify-between'>
                <div className='flex items-center gap-2'>
                  <NextImage src={fromAsset?.logoURI} alt='' className='h-5 w-5' />
                  <Paragraph>
                    {formatAmount(formattedAmounts[Field.CURRENCY_A])} {fromAsset?.symbol}
                  </Paragraph>
                </div>
                <div className='flex items-center gap-2'>
                  <Paragraph>
                    {formatAmount(formattedAmounts[Field.CURRENCY_B])} {toAsset?.symbol}
                  </Paragraph>
                  <NextImage src={toAsset?.logoURI} alt='' className='h-5 w-5' />
                </div>
              </div>
              <div className='-mx-4 lg:-mx-6'>
                {bestQuote?.quoteSource === QuoteSource.ODOS ? (
                  <div className='relative h-[200px] w-full'>
                    <Image
                      className='h-[300px] w-full'
                      src={bestQuote?.routeImage}
                      alt='best route'
                      width={920}
                      height={300}
                      priority
                    />
                  </div>
                ) : (
                  <RouteVisualizer routes={bestQuote?.routes} inputToken={fromAsset} outputToken={toAsset} />
                )}
                {/* {bestTrade && !showWrap && (
                  <div
                    // eslint-disable-next-line max-len
                    className='relative flex px-4 py-4 before:absolute before:left-0 before:top-0 before:h-[48px] before:w-full before:border-x before:border-b before:border-neutral-700 after:w-[60px]'
                  >
                    <div className='relative flex grow px-3'>
                      <div className='flex w-full justify-between space-x-4 overflow-hidden before:content-[""] after:content-[""]'>
                        {bestTrade.route.tokenPath.slice(1).map((token, idx) => {
                          const found = assets.find(ele => ele.address.toLowerCase() === token.address.toLowerCase())
                          return (
                            <div
                              className='h-fit w-fit space-y-1 rounded bg-neutral-600 px-2 py-2'
                              key={`subroute-${idx}`}˝
                            >
                              <div className='flex items-center space-x-1 py-1'>
                                <NextImage src={found?.logoURI} alt='' className='h-4 w-4' />
                                <span className='text-xs text-neutral-200'>{found?.symbol}</span>
                              </div>
                              <div className='flex w-full justify-between space-x-1 pl-1 text-xs'>
                                <Paragraph className='text-xs'>FUSION</Paragraph>
                                <TextHeading className='text-xs'>100%</TextHeading>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                )} */}
              </div>
            </div>
          )}
        </Box>
      </div>
      <WarningModal
        popup={isWarning}
        setPopup={setIsWarning}
        priceImpact={bestQuote?.priceImpact}
        handleSwap={onSwapClick}
      />
    </>
  )
}
