'use client'

/* eslint-disable simple-import-sort/imports */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useAccount, useWalletClient } from 'wagmi'
import { useAssets } from '@/state/assets'
import './index.css'
import {
  Configs,
  useDisclaimerMessage,
  TWAP,
  useTokenPanel,
  usePriceTogglePanel,
  useShowOrderConfirmationModalButton,
  useDurationPanel,
  useChunksPanel,
  useFillDelayPanel,
  OrderHistory,
  ORBS_WEBSITE_URL,
  ORBS_LOGO,
  DEFAULT_DURATION_OPTIONS,
  useInputsError,
  DISCLAIMER_URL,
  useOrderHistoryPanel,
  useSubmitOrderPanel,
  useLimitPricePanel,
  useChunkSizeMessage,
} from '@orbs-network/twap-ui'
import Modal from '@/components/modal'
import { useBestQuote } from '@/state/quotes/hooks'
import { tryParseAmount } from '@/lib/fusion'
import { useCurrency } from '@/hooks/fusion/Tokens'
import { useSettings } from '@/stateV1/settings/hooks'
import CustomTooltip from '@/components/tooltip'
import {
  ChevronDownIcon,
  InfoIcon,
  SwitchVerticalIcon,
  AlertTriangleIcon,
  InfoCircleWhite,
  ArrowRightIcon,
} from '@/svgs'
import { PrimaryButton } from '@/components/buttons/Button'
import Toggle from '@/components/toggle'
import { zeroAddress } from 'viem'
import TokenInput from '@/components/input/TokenInput'
import { EmphasisIconButton } from '@/components/buttons/IconButton'
import { cn, formatAmount } from '@/lib/utils'
import ConnectButton from '@/components/buttons/ConnectButton'
import Tabs from '@/components/tabs'
import TokenBadge from '@/components/badges/TokenBadge'
import TokenModal from '../TokenModal'
import Image from 'next/image'
import Spinner from '@/components/spinner'

const configs = [Configs.Lynex]

const translations = {
  outAmountLoading: 'Fetching Quote...',
  maxChunksError: 'Max. orders amount is {maxChunks}',
}

const TwapContext = React.createContext({})

function useTwapContext() {
  return React.useContext(TwapContext)
}

function PanelContainer({ children, className = '', title, tooltip, smallPadding = false }) {
  const padding = smallPadding ? 'pb-[10px] pl-[10px] pr-[10px] pt-[10px]' : 'p-4'
  return (
    <div className={cn('flex flex-col self-stretch rounded-xl border border-neutral-700', padding, className)}>
      {title && <Label text={title} tooltip={tooltip} className='twap-panel-label mb-[6px]' />}
      {children}
    </div>
  )
}

const parseAssetToTwapAsset = asset => {
  if (!asset) return
  return {
    address: asset.isNative ? zeroAddress : asset.address,
    symbol: asset.symbol,
    logoUrl: asset.logoURI,
    decimals: asset.decimals,
  }
}

const useToken = address => {
  const { data: assets } = useAssets()

  return useMemo(() => {
    const asset = assets.find(it => it.address === address)

    return parseAssetToTwapAsset(asset)
  }, [address, assets])
}

function SharedModal({ isOpen, onClose, title, children, className = '' }) {
  return (
    <Modal width={500} isOpen={isOpen} closeModal={onClose} title={title}>
      <div className={cn('twap-modal-content', className)}>{children}</div>
    </Modal>
  )
}

function Label({ text, tooltip, className = '' }) {
  return (
    <div className={cn('flex items-center gap-1', className)}>
      <span className='twap-label'>{text}</span>
      {tooltip && <Tooltip tooltipText={tooltip} />}
    </div>
  )
}

function SubmitOrderPanel({ children }) {
  const {
    onClose,
    isOpen,
    disclaimerAccepted,
    setDisclaimerAccepted,
    swap: { onSubmit, disabled, isLoading, submitted },
  } = useSubmitOrderPanel()

  return (
    <SharedModal isOpen={isOpen} onClose={onClose} title={!submitted ? 'Review Order' : ''}>
      {children}
      {!submitted && (
        <div className='mt-3 flex flex-col gap-3'>
          <div className='flex flex-row items-center justify-between gap-2'>
            <p className='text-sm'>
              {'Accept '}
              <a href={DISCLAIMER_URL} target='_blank' rel='noopener noreferrer' className='underline'>
                Disclaimer
              </a>
            </p>
            <Toggle checked={disclaimerAccepted} onChange={() => setDisclaimerAccepted(!disclaimerAccepted)} />
          </div>
          <Button disabled={disabled} onClick={() => onSubmit()} loading={isLoading}>
            <span>Place Order</span>
          </Button>
        </div>
      )}
    </SharedModal>
  )
}

function OrderHistoryPanel({ children }) {
  const { isOpen, onClose, onOpen, isLoading, openOrdersCount } = useOrderHistoryPanel()
  return (
    <>
      <SharedModal isOpen={isOpen} onClose={onClose} title='Order History'>
        {children}
      </SharedModal>
      <div
        className='twap-orders__button'
        onClick={() => {
          if (!isLoading) {
            onOpen()
          }
        }}
      >
        <div className='flex items-center gap-2'>
          {isLoading && <Spinner className='h-[16px] w-[16px]' />}
          {isLoading ? (
            <p className='text-sm'>Orders</p>
          ) : (
            <p className='text-sm'>
              {openOrdersCount || 0} {`Open Order${openOrdersCount === 1 ? '' : 's'}`}
            </p>
          )}
        </div>
        <ArrowRightIcon className='w-5' />
      </div>
    </>
  )
}

function Tooltip({ tooltipText }) {
  const [id] = useState(Math.random().toString(36).substring(7))
  return (
    <>
      <InfoIcon className='h-4 w-4 stroke-neutral-400' data-tooltip-id={id} />
      <CustomTooltip
        className='z-50 min-w-[136px] max-w-[320px] !bg-neutral-500 shadow-xl after:!bg-neutral-500'
        id={id}
        place='right'
      >
        {tooltipText}
      </CustomTooltip>
    </>
  )
}

function Button({ children, onClick, disabled, loading, className = '' }) {
  return (
    <PrimaryButton className={cn('w-full', className)} isLoading={loading} disabled={disabled} onClick={onClick}>
      {children}
    </PrimaryButton>
  )
}

function CancelOrderButton({ onClick, isLoading }) {
  return (
    <Button onClick={onClick} loading={isLoading} className='mt-3'>
      <span>Cancel Order</span>
    </Button>
  )
}

function SharedTokenInput({
  asset,
  otherAsset,
  amount,
  setAmount,
  setAsset,
  setOtherAsset,
  className = '',
  showBalance = true,
  disabled = false,
}) {
  return (
    <TokenInput
      asset={asset}
      setAsset={setAsset}
      otherAsset={otherAsset}
      setOtherAsset={setOtherAsset}
      amount={amount}
      useFormattedAmount
      setAmount={setAmount}
      autoFocus
      className={className}
      showBalance={showBalance}
      disabled={disabled}
    />
  )
}

function Input({
  amount,
  setAmount,
  autoFocus,
  disabled,
  type = 'number',
  placeholder = '0.0',
  className = '',
  error = false,
}) {
  return (
    <input
      type={type}
      className={cn(
        'w-full border-0 bg-transparent p-0 text-xl text-neutral-50 placeholder-neutral-400',
        error && 'text-red-500',
        className,
      )}
      placeholder={placeholder}
      value={amount || ''}
      onChange={e => setAmount(e.target.value)}
      min={0}
      autoFocus={autoFocus}
      disabled={disabled}
    />
  )
}

function TokenPanel({ isSrcToken }) {
  const { input, balance } = useTokenPanel({ isSrcToken })
  const { fromAsset, toAsset, setFromAsset, setToAsset } = useTwapContext()

  const tabs = useMemo(
    () =>
      ['10', '25', '50', '75', '100'].map(it => ({
        label: `${it}%`,
        onClickHandler: () => input.onChange(balance * (it / 100)),
      })),
    [balance, input],
  )

  return (
    <>
      {isSrcToken && <Tabs data={tabs} className='mb-2 ml-auto w-fit' />}
      <SharedTokenInput
        amount={input.value}
        setAmount={input.onChange}
        setAsset={isSrcToken ? setFromAsset : setToAsset}
        setOtherAsset={isSrcToken ? setToAsset : setFromAsset}
        asset={isSrcToken ? fromAsset : toAsset}
        otherAsset={isSrcToken ? toAsset : fromAsset}
        disabled={!isSrcToken}
      />
    </>
  )
}

function PriceSwitch() {
  const { isMarketOrder, setIsMarketOrder } = usePriceTogglePanel()

  return (
    <div className='flex items-center justify-end gap-2'>
      <p className='text-sm'>Limit Price</p>
      <Toggle checked={!isMarketOrder} onChange={() => setIsMarketOrder(!isMarketOrder)} />
    </div>
  )
}

function SwitchTokens() {
  const { fromAsset, toAsset, setFromAsset, setToAsset } = useTwapContext()

  return (
    <div className='relative z-10 m-auto flex h-0 items-center justify-center'>
      <EmphasisIconButton
        Icon={SwitchVerticalIcon}
        onClick={() => {
          setFromAsset(toAsset)
          setToAsset(fromAsset)
        }}
      />
    </div>
  )
}

function Twap(props) {
  return (
    <TwapContext.Provider value={props}>
      <TwapContent />
    </TwapContext.Provider>
  )
}

function SelectMenu({ items, selected, onSelect, className = '' }) {
  const [open, setOpen] = useState(false)
  const wrapperRef = useRef(null)

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [wrapperRef])

  return (
    <div className={cn('twap-select-menu relative hidden w-auto lg:block', className)} ref={wrapperRef}>
      <div
        className='twap-select-menu-button flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-700 bg-neutral-700 py-3 pl-3 pr-4 lg:pl-1.5 lg:pr-2.5 xl:pl-3 xl:pr-4'
        onClick={() => setOpen(!open)}
      >
        <span className='text-[14px] font-semibold capitalize'>{selected.text}</span>
        <ChevronDownIcon
          className={cn('transfrom h-5 w-5 transition-all duration-150 ease-out', open ? 'rotate-180' : 'rotate-0')}
        />
      </div>
      <div
        className={cn(
          'visible absolute right-0 z-10 mt-2 flex-col items-start justify-start gap-1',
          'rounded-xl border border-neutral-600 bg-neutral-800 p-2 opacity-100 shadow',
          'transition-all duration-150 ease-out',
          !open && 'invisible opacity-0',
        )}
      >
        {items.map(item => (
          <div
            className={cn(
              'inline-flex w-full cursor-pointer flex-col items-start justify-center gap-1',
              'rounded-md p-3 text-neutral-300 transition-all duration-150 ease-out hover:bg-neutral-700 hover:text-neutral-50',
            )}
            key={item.value}
            onClick={() => {
              setOpen(false)
              onSelect(item)
            }}
          >
            <div className='flex items-center gap-2'>
              <span className='font-semibold capitalize'>{item.text}</span>
              {selected.value === item.value && <div className='h-2 w-2 rounded-full bg-primary-600' />}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function ShowConfirmationButton() {
  const { address: account } = useAccount()
  const { onClick, text, disabled, loading } = useShowOrderConfirmationModalButton()
  return account ? (
    <PrimaryButton className='w-full' isLoading={loading} disabled={disabled} onClick={onClick}>
      {text}
    </PrimaryButton>
  ) : (
    <ConnectButton className='w-full' />
  )
}

function DurationPanel() {
  const { duration, onInputChange, setDuration, title, tooltip } = useDurationPanel()
  const selected = DEFAULT_DURATION_OPTIONS.find(it => it.value === duration.unit)

  const onSelect = useCallback(
    item => {
      setDuration({
        value: duration.value,
        unit: item.value,
      })
    },
    [duration.value, setDuration],
  )

  return (
    <PanelContainer title={title} tooltip={tooltip} smallPadding>
      <div className='flex items-center justify-between gap-2'>
        <Input amount={duration.value} setAmount={onInputChange} autoFocus={false} disabled={false} />
        <SelectMenu items={DEFAULT_DURATION_OPTIONS} selected={selected} onSelect={onSelect} />
      </div>
    </PanelContainer>
  )
}

function TradesAmountPanel({ className = '' }) {
  const { trades, onChange, error, label, tooltip } = useChunksPanel()

  return (
    <PanelContainer className={className} title={label} tooltip={tooltip} smallPadding>
      <div className='mt-[5px] flex items-center justify-between gap-2'>
        <Input
          className='text-[18px]'
          amount={trades}
          setAmount={onChange}
          autoFocus={false}
          disabled={false}
          error={Boolean(error)}
        />
        <span className='text-sm font-medium text-neutral-300'>Orders</span>
      </div>
    </PanelContainer>
  )
}

function FillDelayPanel({ className = '' }) {
  const { fillDelay, onInputChange, setFillDelay, error, title, tooltip } = useFillDelayPanel()
  const selected = DEFAULT_DURATION_OPTIONS.find(it => it.value === fillDelay.unit)

  const onSelect = useCallback(
    item => {
      setFillDelay({
        value: fillDelay.value,
        unit: item.value,
      })
    },
    [fillDelay.value, setFillDelay],
  )

  return (
    <PanelContainer className={className} title={title} tooltip={tooltip} smallPadding>
      <div className='flex items-center justify-between gap-2'>
        <Input
          amount={fillDelay.value}
          setAmount={onInputChange}
          autoFocus={false}
          disabled={false}
          error={Boolean(error)}
          className='text-[18px]'
        />
        <SelectMenu items={DEFAULT_DURATION_OPTIONS} selected={selected} onSelect={onSelect} />
      </div>
    </PanelContainer>
  )
}

function TwapInputs() {
  return (
    <div className='flex w-full flex-col flex-nowrap gap-[5px] sm:flex-row'>
      <FillDelayPanel className='w-full sm:w-[55%]' />
      <TradesAmountPanel className='w-full sm:flex-1' />
    </div>
  )
}

function LimitPrice() {
  const { onInvert, isInverted, input, hide, percent } = useLimitPricePanel()
  const { fromAsset, toAsset, setFromAsset, setToAsset } = useTwapContext()
  const [tokenPopup, setTokenPopup] = useState(false)

  const tabs = useMemo(() => {
    const result = percent.buttons.map(p => {
      if (p.isReset) {
        return { label: '0%', onClickHandler: () => percent.onPercent(0) }
      }
      return { label: p.text, onClickHandler: p.onClick }
    })

    return result
  }, [percent])

  if (hide) return null

  return (
    <PanelContainer className='gap-0'>
      <div className='mb-3 flex items-center justify-between'>
        <div className='flex items-center gap-2 text-sm font-medium'>
          <span>Swap when 1</span>
          <TokenBadge
            asset={isInverted ? toAsset : fromAsset}
            disabled={false}
            onClick={() => setTokenPopup(true)}
            className='cursor-pointer gap-1 text-[13px]'
          />
          <span>is worth</span>
        </div>
        <EmphasisIconButton Icon={SwitchVerticalIcon} onClick={onInvert} className='twap-limit-price-invert-button' />
      </div>
      <SharedTokenInput
        asset={isInverted ? fromAsset : toAsset}
        otherAsset={isInverted ? toAsset : fromAsset}
        amount={input.value}
        setAmount={input.onChange}
        setAsset={isInverted ? setFromAsset : setToAsset}
        className='no-focus-bg !border-none p-0'
        showBalance={false}
      />
      <Tabs data={tabs} className='ml-auto' />
      <TokenModal
        popup={tokenPopup}
        setPopup={setTokenPopup}
        selectedAsset={isInverted ? toAsset : fromAsset}
        setSelectedAsset={isInverted ? setToAsset : setFromAsset}
        otherAsset={isInverted ? fromAsset : toAsset}
        setOtherAsset={isInverted ? setFromAsset : setToAsset}
      />
    </PanelContainer>
  )
}

function TradeAmountMessage() {
  const { usdAmount, tokenAmount, token, hide } = useChunkSizeMessage()
  if (hide) return null

  return (
    <div className={cn('text-sm')}>
      {formatAmount(tokenAmount)} {token?.symbol} <span>(${formatAmount(usdAmount)})</span> per trade
    </div>
  )
}

function DisclaimerMessage() {
  const { text } = useDisclaimerMessage()
  return (
    <PanelContainer className='flex flex-row items-start gap-2 border-none bg-neutral-800'>
      <InfoCircleWhite className='relative top-1 h-4 w-4' />
      <p className='flex-1 text-sm'>{text}</p>
    </PanelContainer>
  )
}

function ErrorMessage() {
  const error = useInputsError()

  if (!error) return null
  return (
    <PanelContainer className='flex flex-row items-start gap-2 border border-red-600 bg-neutral-900 pb-[10px] pt-[10px]'>
      <AlertTriangleIcon className='twap-inputs__error-icon' />
      <p className='flex-1 text-sm font-medium text-neutral-200'>{error.message}</p>
    </PanelContainer>
  )
}

function PoweredByOrbs() {
  return (
    <a
      className='mt-2 flex items-center justify-center gap-2 pt-2'
      href={ORBS_WEBSITE_URL}
      target='_blank'
      rel='noopener noreferrer'
    >
      <p className='text-[15px] font-medium'>Powered by Orbs</p>
      <Image src={ORBS_LOGO} alt='Orbs' width={20} height={100} />
    </a>
  )
}

function TwapContent() {
  const { address: account, chainId } = useAccount()
  const { slippage } = useSettings()
  const { data } = useWalletClient()
  const { fromAsset, toAsset, limit } = useTwapContext()

  const currencyIn = useCurrency(fromAsset ? fromAsset.address : undefined)

  const { data: bestQuote, isLoading: loadingQuote } = useBestQuote({
    assetIn: fromAsset,
    assetOut: toAsset,
    amountIn: tryParseAmount('1', currencyIn ?? undefined),
    fromAmount: '1',
    slippage,
  })

  const config = useMemo(() => configs.find(it => it.chainId === chainId) || configs[0], [chainId])
  const srcToken = useMemo(() => parseAssetToTwapAsset(fromAsset), [fromAsset])
  const dstToken = useMemo(() => parseAssetToTwapAsset(toAsset), [toAsset])

  const marketReferencePrice = useMemo(
    () => ({
      value: bestQuote?.trade.outputAmount.numerator.toString(),
      isLoading: loadingQuote,
    }),
    [bestQuote?.trade.outputAmount.numerator, loadingQuote],
  )

  return (
    <TWAP
      config={config}
      provider={data?.transport}
      account={account}
      srcToken={srcToken}
      dstToken={dstToken}
      isLimitPanel={limit}
      srcUsd1Token={fromAsset?.price}
      dstUsd1Token={toAsset?.price}
      srcBalance={fromAsset?.balance}
      dstBalance={toAsset?.balance}
      marketReferencePrice={marketReferencePrice}
      chainId={chainId}
      isExactAppoval
      translations={translations}
      orderDisclaimerAcceptedByDefault
      fee={0.25}
      SubmitOrderPanel={SubmitOrderPanel}
      OrderHistory={{
        Panel: OrderHistoryPanel,
        SelectMenu,
        CancelOrderButton,
      }}
      components={{
        Label,
        TransactionModal: {
          Spinner: <Spinner className='h-[60px] w-[60px]' />,
        },
      }}
      useToken={useToken}
    >
      <div className='twap-container flex flex-col gap-3'>
        <>
          <PriceSwitch />
          <LimitPrice />
          <div className='relative flex w-full flex-col items-end gap-1'>
            <TokenPanel isSrcToken />
            <SwitchTokens />
            <TokenPanel isSrcToken={false} />
          </div>
        </>
        {limit ? <DurationPanel /> : <TwapInputs />}
        <TradeAmountMessage />
        <ErrorMessage />
        <ShowConfirmationButton />
        <div className='flex flex-col gap-3'>
          <DisclaimerMessage />
          <OrderHistory />
          <PoweredByOrbs />
        </div>
      </div>
    </TWAP>
  )
}

export { Twap }
