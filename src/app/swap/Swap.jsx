'use client'

/**
 * @i18n
 * Insufficient {{symbol}} balance
 * {{symbolA}} per {{symbolB}}
 */

import BigNumber from 'bignumber.js'
import dynamic from 'next/dynamic'
import Image from 'next/image'
import { useCallback, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useChainId } from 'wagmi'

import { Alert } from '@/components/alert'
import Box from '@/components/box'
import { EmphasisButton, GradientButton, PrimaryButton, TextButton } from '@/components/buttons/Button'
import ConnectButton from '@/components/buttons/ConnectButton'
import { EmphasisIconButton } from '@/components/buttons/IconButton'
import NextImage from '@/components/image/NextImage'
import TokenInput from '@/components/input/TokenInput'
import { RouteVisualizer } from '@/components/routeVisualizer'
import Selection from '@/components/selection'
import Skeleton from '@/components/skeleton'
import Tabs from '@/components/tabs'
import { Paragraph, TextHeading } from '@/components/typography'
import { FeatureFlag, isFeatureEnabled } from '@/config'
import { QuoteSource } from '@/config/routing'
import { SWAP_TYPES } from '@/constant'
import { useProject } from '@/context/ProjectProvider'
import { useCurrency } from '@/hooks/fusion/Tokens'
import useWallet from '@/hooks/useWallet'
import { tryParseAmount } from '@/lib/fusion'
import { formatAmount } from '@/lib/utils'
import TxnSettings from '@/modules/SettingsModal'
import SwapChart from '@/modules/SwapChart'
import { isImportedToken } from '@/state/assets/storage'
import { useBestQuote, useSwap } from '@/state/quotes/hooks'
import { Field } from '@/stateV1/fusion/actions'
import { useChartSettings, useSettings } from '@/stateV1/settings/hooks'
import { InfoIcon, RefreshIcon, SwitchVerticalIcon, WarningIcon } from '@/svgs'

import WarningModal from './WarningModal'

const Twap = dynamic(() => import('@/modules/TwapAndLimit').then(it => it.Twap), {
  ssr: false,
  loading: () => <Skeleton className='h-64' />,
})

export default function Swap({
  fromAsset,
  toAsset,
  setFromAsset,
  setToAsset,
  isWrap,
  isUnwrap,
  onWrap,
  onUnwrap,
  wrapPending,
  swapType,
  setSwapType,
}) {
  const [typedValue, setTypedValue] = useState('')
  const { currentFeatures, currentProject } = useProject()
  const [isWarning, setIsWarning] = useState(false)
  const { slippage, deadline } = useSettings()
  const { account } = useWallet()
  const currencyIn = useCurrency(fromAsset ? fromAsset.address : undefined)
  const currencyOut = useCurrency(toAsset ? toAsset.address : undefined)
  const chainId = useChainId()
  const { t } = useTranslation()
  const { showChart } = useChartSettings()

  const showWrap = useMemo(() => isWrap || isUnwrap, [isWrap, isUnwrap])

  const hasImportedToken = useMemo(() => {
    if (!fromAsset || !toAsset) return false
    return isImportedToken(fromAsset) || isImportedToken(toAsset)
  }, [fromAsset, toAsset])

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
    skip: showWrap,
  })

  const { mutateAsync: swap, isPending: isSwapPending } = useSwap()

  const parsedAmounts = useMemo(
    () =>
      showWrap
        ? { [Field.CURRENCY_A]: parsedAmount, [Field.CURRENCY_B]: parsedAmount }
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
      return { isError: true, label: t('Select a token') }
    }

    if (!parsedAmount) {
      return { isError: true, label: t('Enter an amount') }
    }

    if (
      fromAsset.balance &&
      new BigNumber(parsedAmounts[Field.CURRENCY_A]?.toExact()).times(10 ** fromAsset.decimals).gt(fromAsset.balance)
    ) {
      return { isError: true, label: t('Insufficient {{symbol}} balance', { symbol: fromAsset.symbol }) }
    }

    if (isWrap) {
      return { isError: false, label: t('Wrap') }
    }

    if (isUnwrap) {
      return { isError: false, label: t('Unwrap') }
    }

    if (loadingQuote) {
      return { isError: false, label: t('Fetching Quote...') }
    }

    if (!bestQuote) {
      return { isError: true, label: t('Insufficient liquidity for this trade') }
    }

    if (isSwapPending) {
      return { isError: false, label: t('Swapping...') }
    }

    return { isError: false, label: t('Swap') }
  }, [fromAsset, toAsset, parsedAmount, parsedAmounts, bestQuote, isSwapPending, loadingQuote, isWrap, isUnwrap, t])

  const onInputFieldChange = useCallback(val => {
    setTypedValue(val)
  }, [])

  const handlePercentageClick = useCallback(
    percentage => {
      const balance = fromAsset?.formattedBalance || '0'
      const { decimals, symbol } = fromAsset || {}
      if (decimals == null) {
        throw new Error(`Token decimals missing for asset: ${symbol || 'unknown'}`)
      }
      const amount = new BigNumber(balance).times(percentage)
      const rounded = amount.toFixed(decimals, BigNumber.ROUND_DOWN)
      onInputFieldChange(rounded)
    },
    [fromAsset, onInputFieldChange],
  )

  const inputPercents = useMemo(
    () => [
      { label: '10%', onClickHandler: () => handlePercentageClick(0.1), disabled: fromAsset?.decimals == null },
      { label: '25%', onClickHandler: () => handlePercentageClick(0.25), disabled: fromAsset?.decimals == null },
      { label: '50%', onClickHandler: () => handlePercentageClick(0.5), disabled: fromAsset?.decimals == null },
      { label: 'Max', onClickHandler: () => handlePercentageClick(1), disabled: fromAsset?.decimals == null },
    ],
    [handlePercentageClick, fromAsset?.decimals],
  )

  const handleSwap = useCallback(async () => {
    if (!bestQuote) {
      console.error('No valid trade found')
      return
    }

    await swap({
      trade: bestQuote.trade,
      source: bestQuote.quoteSource,
      account,
      chainId,
      allowedSlippage: slippage,
      deadline,
    })
  }, [bestQuote, swap, account, chainId, slippage, deadline])

  const onSwapClick = useCallback(() => {
    if (isWrap) {
      onWrap({ amountWei: parsedAmount?.quotient, chainId })
    } else if (isUnwrap) {
      onUnwrap({ amountWei: parsedAmount?.quotient, chainId })
    } else if (parseFloat(bestQuote?.priceImpact) > 5) {
      setIsWarning(true)
    } else {
      handleSwap()
    }
  }, [bestQuote, isWrap, isUnwrap, onWrap, onUnwrap, parsedAmount, handleSwap, chainId])

  const SWAP_TYPES_ITEMS = useMemo(() => {
    const items = [{ key: SWAP_TYPES.SWAP, label: t('Swap') }]

    if (currentFeatures?.twap) {
      items.push({ key: SWAP_TYPES.TWAP, label: t('TWAP') }, { key: SWAP_TYPES.LIMIT, label: t('Limit') })
    }

    return items
  }, [currentFeatures, t])

  const title = useMemo(() => {
    switch (swapType) {
      case SWAP_TYPES.TWAP:
        return t('TWAP')
      case SWAP_TYPES.LIMIT:
        return t('Limit')
      default:
        return t('Swap')
    }
  }, [swapType, t])

  const swapTypeSelections = useMemo(
    () =>
      SWAP_TYPES_ITEMS.map(ele => ({
        label: ele.label,
        active: swapType === ele.key,
        onClickHandler: () => {
          setSwapType(ele.key)
        },
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [swapType, setSwapType, SWAP_TYPES_ITEMS],
  )
  const isTwap = swapType === SWAP_TYPES.TWAP || swapType === SWAP_TYPES.LIMIT

  const chartActiveFlag = isFeatureEnabled(chainId, FeatureFlag.SwapChart) && showChart

  // Define renderSwapContent inside the component to access component variables
  const renderSwapContent = () => {
    if (isTwap) {
      return (
        <Twap
          fromAsset={fromAsset}
          toAsset={toAsset}
          setFromAsset={setFromAsset}
          setToAsset={setToAsset}
          limit={swapType === SWAP_TYPES.LIMIT}
        />
      )
    }

    return (
      <SwapForm
        fromAsset={fromAsset}
        toAsset={toAsset}
        setFromAsset={setFromAsset}
        setToAsset={setToAsset}
        formattedAmounts={formattedAmounts}
        onInputFieldChange={onInputFieldChange}
        inputPercents={inputPercents}
        bestQuote={bestQuote}
        showWrap={showWrap}
        btnMsg={btnMsg}
        account={account}
        onSwapClick={onSwapClick}
        wrapPending={wrapPending}
        isSwapPending={isSwapPending}
        loadingQuote={loadingQuote}
        hasImportedToken={hasImportedToken}
        t={t}
        currentProject={currentProject}
      />
    )
  }

  return (
    <div className='w-full'>
      {chartActiveFlag ? (
        <div className='flex w-full flex-col lg:flex-row lg:items-start lg:gap-6'>
          {/* Left side - Swap Controls */}
          <div className='mb-4 w-full lg:mb-0 lg:w-[508px] lg:flex-shrink-0'>
            <SwapControls
              title={title}
              swapTypeSelections={swapTypeSelections}
              showTypeSelection={SWAP_TYPES_ITEMS.length > 1}
              t={t}
            >
              {renderSwapContent()}
            </SwapControls>
          </div>

          {/* Right side - Chart and Route */}
          <div className='w-full lg:min-w-[500px] lg:flex-1'>
            <SwapChart assetIn={fromAsset} assetOut={toAsset} />
            {!isTwap && (
              <Box className='mt-4 w-full'>
                <RouteDetails
                  isWrap={isWrap}
                  isUnwrap={isUnwrap}
                  bestQuote={bestQuote}
                  loadingQuote={loadingQuote}
                  formattedAmounts={formattedAmounts}
                  fromAsset={fromAsset}
                  toAsset={toAsset}
                  refetch={refetch}
                />
              </Box>
            )}
          </div>
        </div>
      ) : (
        /* Centered Layout */
        <div className='flex w-full flex-col items-center'>
          {/* Swap Controls */}
          <div className='w-full max-w-[600px]'>
            <SwapControls
              title={title}
              swapTypeSelections={swapTypeSelections}
              showTypeSelection={SWAP_TYPES_ITEMS.length > 1}
              t={t}
            >
              {renderSwapContent()}
            </SwapControls>
          </div>

          {/* Route Visualization - aligned with swap width */}
          <Box className='mt-4 w-full max-w-[600px]'>
            <RouteDetails
              isWrap={isWrap}
              isUnwrap={isUnwrap}
              bestQuote={bestQuote}
              loadingQuote={loadingQuote}
              formattedAmounts={formattedAmounts}
              fromAsset={fromAsset}
              toAsset={toAsset}
              refetch={refetch}
            />
          </Box>
        </div>
      )}

      <WarningModal
        popup={isWarning}
        setPopup={setIsWarning}
        priceImpact={bestQuote?.priceImpact}
        handleSwap={handleSwap}
      />
    </div>
  )
}

// Component definitions

function SwapControls({ children, title, swapTypeSelections, showTypeSelection, t }) {
  return (
    <>
      {showTypeSelection && <Selection className='mb-5 mt-5 w-full' isFull data={swapTypeSelections} />}
      <Box className='w-full'>
        <div className='mb-3 flex items-center justify-between'>
          <h2 className='z-10'>{t(title)}</h2>
          <div className='flex items-center gap-2'>
            <TxnSettings />
          </div>
        </div>
        {children}
      </Box>
    </>
  )
}

function SwapForm({
  fromAsset,
  toAsset,
  setFromAsset,
  setToAsset,
  formattedAmounts,
  onInputFieldChange,
  inputPercents,
  bestQuote,
  showWrap,
  btnMsg,
  account,
  onSwapClick,
  wrapPending,
  isSwapPending,
  loadingQuote,
  hasImportedToken,
  t,
  currentProject,
}) {
  return (
    <>
      <div className='my-3 flex flex-col items-end gap-2'>
        <Tabs data={inputPercents} />
        <div className='relative flex w-full flex-col items-end gap-2'>
          <TokenInput
            asset={fromAsset}
            setAsset={asset => setFromAsset(asset)}
            otherAsset={toAsset}
            setOtherAsset={asset => setToAsset(asset)}
            amount={formattedAmounts[Field.CURRENCY_A]}
            useFormattedAmount
            setAmount={val => {
              onInputFieldChange(val)
            }}
            autoFocus
          />
          {currentProject?.branding?.singleIcon ? (
            <EmphasisButton
              onClick={() => {
                setFromAsset(toAsset)
                setToAsset(fromAsset)
              }}
              className='border-gradient absolute left-0 right-0 top-[84px] z-10 m-auto rounded-lg active:outline-focus disabled:cursor-not-allowed lg:h-11 lg:w-11'
            >
              <Image width={15} height={15} src={currentProject?.branding?.singleIcon} alt='single icon' />
            </EmphasisButton>
          ) : (
            <EmphasisIconButton
              className='absolute left-0 right-0 top-[84px] z-10 m-auto'
              Icon={SwitchVerticalIcon}
              onClick={() => {
                setFromAsset(toAsset)
                setToAsset(fromAsset)
              }}
            />
          )}
          <TokenInput
            asset={toAsset}
            setAsset={asset => setToAsset(asset)}
            otherAsset={fromAsset}
            setOtherAsset={asset => setFromAsset(asset)}
            amount={formattedAmounts[Field.CURRENCY_B]}
            useFormattedAmount
            showCaret
            disabled
          />
          {loadingQuote && <Skeleton className='mt-4 h-[76px] w-full' />}
        </div>
      </div>
      {hasImportedToken && (
        <Alert className='mb-3'>
          <WarningIcon className='h-6 w-6' />
          <p className='text-sm'>{t('WARNING! Token imported; trade at your own risk.')}</p>
        </Alert>
      )}
      {bestQuote && !showWrap && <QuoteDetails bestQuote={bestQuote} fromAsset={fromAsset} toAsset={toAsset} t={t} />}

      {account && !currentProject?.branding?.singleIcon && (
        <PrimaryButton
          className='mt-3 w-full'
          isLoading={isSwapPending || loadingQuote}
          disabled={btnMsg.isError || wrapPending || isSwapPending || loadingQuote}
          onClick={onSwapClick}
        >
          {btnMsg.label}
        </PrimaryButton>
      )}
      {account && currentProject?.branding?.singleIcon && (
        <GradientButton
          className='mt-3 w-full'
          isLoading={isSwapPending || loadingQuote}
          disabled={btnMsg.isError || wrapPending || isSwapPending || loadingQuote}
          onClick={onSwapClick}
        >
          {btnMsg.label}
        </GradientButton>
      )}
      {!account && <ConnectButton className='mt-3 w-full' />}
    </>
  )
}

function QuoteDetails({ bestQuote, fromAsset, toAsset, t }) {
  return (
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
        <TextHeading>{t('Minimum Received')}</TextHeading>
        <Paragraph>{new BigNumber(bestQuote?.minimumAmountOut ?? 0).toFixed(6)}</Paragraph>
      </div>
      {bestQuote?.priceImpact && (
        <>
          <div className='flex items-center justify-between'>
            <TextHeading>{t('Price Impact')}</TextHeading>
            <Paragraph>{isNaN(bestQuote?.priceImpact) ? '0' : bestQuote?.priceImpact}%</Paragraph>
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
  )
}

function RouteDetails({ isWrap, isUnwrap, bestQuote, loadingQuote, formattedAmounts, fromAsset, toAsset, refetch }) {
  const { t } = useTranslation()
  return (
    <>
      <div className='flex justify-between' onClick={() => refetch()}>
        <div className='flex items-center gap-2'>
          {loadingQuote && <Skeleton className='h-6 w-16' />}
          <TextHeading className='text-xl'>
            {isWrap
              ? t('Wrap Native')
              : isUnwrap
                ? t('Unwrap Native')
                : `${bestQuote?.quoteSource ?? ''} ${t('Routing')}`}
          </TextHeading>
        </div>

        <TextButton className='text-xs' iconClassName='lg:h-4 lg:w-4' LeadingIcon={RefreshIcon}>
          {t('Refresh Quote')}
        </TextButton>
      </div>
      {!isWrap && !isUnwrap && (
        <>
          {loadingQuote ? (
            <Skeleton className='h-[200px] w-full' />
          ) : (
            <RouteVisualization
              fromAsset={fromAsset}
              toAsset={toAsset}
              formattedAmounts={formattedAmounts}
              bestQuote={bestQuote}
              loadingQuote={loadingQuote}
            />
          )}
        </>
      )}
    </>
  )
}

function RouteVisualization({ fromAsset, toAsset, formattedAmounts, bestQuote, loadingQuote }) {
  return (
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
          <>
            <RouteVisualizer routes={bestQuote?.routes} inputToken={fromAsset} outputToken={toAsset} />
            {!loadingQuote && bestQuote?.quoteSource === QuoteSource.FUSION && (
              <div className='relative'>
                <div className='absolute bottom-2 right-2'>
                  <NextImage src='/images/algebra.svg' alt='Algebra' className='h-5' />
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
