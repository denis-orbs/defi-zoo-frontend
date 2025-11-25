'use client'

/* eslint-disable simple-import-sort/imports */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useAccount, useChainId, useSwitchChain, useWalletClient } from 'wagmi'
import { useAssets, useUserBalances } from '@/state/assets'
import './index.css'
import {
  Components,
  DEFAULT_DURATION_OPTIONS,
  DISCLAIMER_URL,
  Module,
  ORBS_LOGO,
  ORBS_WEBSITE_URL,
  Partners,
  TWAP,
  useDisclaimerPanel,
  useDstTokenPanel,
  useDurationPanel,
  useFillDelayPanel,
  useFormatNumber,
  useInputErrors,
  useInvertTradePanel,
  useLimitPricePanel,
  useOrderHistoryPanel,
  useSrcTokenPanel,
  useSubmitSwapPanel,
  useTradesPanel,
  useTriggerPricePanel,
  useTypedSrcAmount,
} from '@orbs-network/twap-ui'
import Modal from '@/components/modal'
import { useBestQuote } from '@/state/quotes/hooks'
import { tryParseAmount } from '@/lib/fusion'
import { useCurrency } from '@/hooks/fusion/Tokens'
import { useSettings } from '@/stateV1/settings/hooks'
import CustomTooltip from '@/components/tooltip'
import { createPortal } from 'react-dom'

import {
  ChevronDownIcon,
  InfoIcon,
  SwitchVerticalIcon,
  AlertTriangleIcon,
  InfoCircleWhite,
  ArrowRightIcon,
} from '@/svgs'
import { PrimaryButton } from '@/components/buttons/Button'
import { zeroAddress } from 'viem'
import TokenInput from '@/components/input/TokenInput'
import { EmphasisIconButton, TextIconButton } from '@/components/buttons/IconButton'
import { cn } from '@/lib/utils'
import ConnectButton from '@/components/buttons/ConnectButton'
import Tabs from '@/components/tabs'
import Image from 'next/image'
import Spinner from '@/components/spinner'
import { SWAP_TYPES } from '@/constant'
import { linea } from 'viem/chains'
import Toggle from '@/components/toggle'
import { toast } from 'react-toastify'

const SUPPORTED_CHAINS = [linea.id]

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

function SharedModal({ isOpen, onClose, title, children, className = '', onBackClick, fontSizeTitle }) {
  return (
    <Modal
      fontSizeTitle={fontSizeTitle}
      width={500}
      isOpen={isOpen}
      closeModal={onClose}
      title={title}
      onClickHandler={onBackClick}
      isBack={Boolean(onBackClick)}
    >
      <div className={cn('twap-modal-content', className)}>{children}</div>
    </Modal>
  )
}

function Label({ text, tooltip, className = '' }) {
  return (
    <div className={cn('flex items-center gap-1', className)}>
      <span className='twap-label text-sm font-medium'>{text}</span>
      {tooltip && <Tooltip tooltipText={tooltip} />}
    </div>
  )
}

function OrderHistoryPanel() {
  const { isLoading, statuses, onSelectStatus, selectedStatus, selectedOrder, onHideSelectedOrder, openOrdersCount } =
    useOrderHistoryPanel()
  const [isOpen, setIsOpen] = useState(false)

  const items = useMemo(
    () =>
      statuses.map(status => ({
        text: status.text,
        value: status.value,
      })),
    [statuses],
  )

  const selected = useMemo(() => items.find(item => item.value === selectedStatus), [items, selectedStatus])

  return (
    <>
      <SharedModal
        fontSizeTitle={selectedOrder ? '27px' : ''}
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title={selectedOrder ? selectedOrder.title : 'Order History'}
        onBackClick={selectedOrder ? () => onHideSelectedOrder() : undefined}
      >
        <div className='flex flex-col gap-4'>
          {!selectedOrder && (
            <div className='max-w-[200px]'>
              <SelectMenu items={items} selected={selected} onSelect={it => onSelectStatus(it.value)} />
            </div>
          )}
          <Components.Orders />
        </div>
      </SharedModal>
      <div className='twap-orders__button' onClick={() => setIsOpen(true)}>
        <div className='flex items-center gap-2'>
          {isLoading && <Spinner className='h-[16px] w-[16px]' />}
          <p className='text-sm'>
            View Orders{' '}
            <span className='text-neutral-300'>
              {openOrdersCount > 0 ? `(${openOrdersCount} open order${openOrdersCount > 1 ? 's' : ''})` : ''}
            </span>
          </p>
        </div>
        <ArrowRightIcon className='w-5' />
      </div>
    </>
  )
}

function Tooltip({ tooltipText, children }) {
  const [id] = useState(Math.random().toString(36).substring(7))
  return (
    <>
      <div data-tooltip-id={id}>{children || <InfoIcon className='h-4 w-4 stroke-neutral-400' />}</div>
      <CustomTooltip
        className='z-50 min-w-[136px] max-w-[320px] break-words !bg-neutral-500 shadow-xl after:!bg-neutral-500'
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
  const srcTokenPanel = useSrcTokenPanel()
  const dstTokenPanel = useDstTokenPanel()
  const { value, onChange, onMax, balance } = isSrcToken ? srcTokenPanel : dstTokenPanel
  const { fromAsset, toAsset, setFromAsset, setToAsset } = useTwapContext()

  const tabs = useMemo(
    () =>
      ['10', '25', '50', '75', '100'].map(it => ({
        label: `${it}%`,
        onClickHandler: () => (it === '100' ? onMax() : onChange(balance * (it / 100))),
      })),
    [onChange, balance, onMax],
  )

  return (
    <>
      {isSrcToken && <Tabs data={tabs} className='mb-2 ml-auto w-fit' />}
      <SharedTokenInput
        amount={value}
        setAmount={onChange}
        setAsset={isSrcToken ? setFromAsset : setToAsset}
        setOtherAsset={isSrcToken ? setToAsset : setFromAsset}
        asset={isSrcToken ? fromAsset : toAsset}
        otherAsset={isSrcToken ? toAsset : fromAsset}
        disabled={!isSrcToken}
      />
    </>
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

function TwapPanel({ swapType, fromAsset, toAsset, setFromAsset, setToAsset }) {
  const modulePanel = useMemo(() => {
    switch (swapType) {
      case SWAP_TYPES.TWAP:
        return Module.TWAP
      case SWAP_TYPES.LIMIT:
        return Module.LIMIT
      case SWAP_TYPES.STOP_LOSS:
        return Module.STOP_LOSS
      case SWAP_TYPES.TAKE_PROFIT:
        return Module.TAKE_PROFIT
      default:
        return Module.TWAP
    }
  }, [swapType])

  const value = useMemo(
    () => ({
      fromAsset,
      toAsset,
      setFromAsset,
      setToAsset,
      modulePanel,
    }),
    [fromAsset, toAsset, setFromAsset, setToAsset, modulePanel],
  )

  return (
    <TwapContext.Provider value={value}>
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
          className={cn('h-5 w-5 transition-all duration-150 ease-out', open ? 'rotate-180' : 'rotate-0')}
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

function SubmitOrderModal({ loadingQuote }) {
  const { openSubmitModalButton, onOpenModal, onCloseModal, status, onSubmitOrder, swapLoading } = useSubmitSwapPanel()
  const [open, setOpen] = useState(false)
  const [disclaimerAccepted, setDisclaimerAccepted] = useState(true)

  const onOpen = useCallback(() => {
    setOpen(true)
    onOpenModal()
  }, [onOpenModal])

  const onClose = useCallback(() => {
    setOpen(false)
    onCloseModal()
  }, [onCloseModal])

  return (
    <>
      <SharedModal isOpen={open} onClose={onClose} title={status ? '' : 'Confirm Swap'}>
        <Components.SubmitOrderPanel
          reviewDetails={
            <div className='mt-3 flex flex-col gap-4'>
              <div className='flex items-center justify-between gap-3'>
                <p>
                  Accept{' '}
                  <a
                    href={DISCLAIMER_URL}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='text-primary-600 underline'
                  >
                    Disclaimer
                  </a>{' '}
                </p>
                <Toggle
                  toggleId='disclaimer-toggle'
                  checked={disclaimerAccepted}
                  onChange={() => setDisclaimerAccepted(!disclaimerAccepted)}
                />
              </div>
              <PrimaryButton
                onClick={onSubmitOrder}
                disabled={!disclaimerAccepted || swapLoading}
                loading={swapLoading}
              >
                Confirm
              </PrimaryButton>
            </div>
          }
        />
      </SharedModal>
      <ShowConfirmationButton
        onClick={onOpen}
        disabled={openSubmitModalButton.disabled}
        loading={openSubmitModalButton.loading}
        text={openSubmitModalButton.text}
        loadingQuote={loadingQuote}
      />
    </>
  )
}

function ShowConfirmationButton({ onClick, disabled, loading, text, loadingQuote }) {
  const { address: account } = useAccount()
  const chainId = useChainId()
  const { switchChain } = useSwitchChain()

  if (!account) {
    return <ConnectButton className='w-full' />
  }

  if (!SUPPORTED_CHAINS.includes(chainId)) {
    return (
      <PrimaryButton
        className='w-full'
        isLoading={loading}
        disabled={disabled}
        onClick={() => switchChain({ chainId: linea.id })}
      >
        Switch to Linea
      </PrimaryButton>
    )
  }

  return (
    <PrimaryButton
      className='w-full'
      isLoading={loading || loadingQuote}
      disabled={disabled || loadingQuote}
      onClick={onClick}
    >
      {loadingQuote ? 'Fetching Quote...' : text}
    </PrimaryButton>
  )
}

function DurationPanel() {
  const { duration, onInputChange, onUnitSelect, label, tooltip } = useDurationPanel()
  const selected = useMemo(() => DEFAULT_DURATION_OPTIONS.find(it => it.value === duration.unit), [duration])

  return (
    <PanelContainer title={label} tooltip={tooltip} smallPadding>
      <div className='flex items-center justify-between gap-2'>
        <Input amount={duration.value} setAmount={onInputChange} autoFocus={false} disabled={false} />
        <SelectMenu items={DEFAULT_DURATION_OPTIONS} selected={selected} onSelect={it => onUnitSelect(it.value)} />
      </div>
    </PanelContainer>
  )
}

function TradesAmountPanel() {
  const { totalTrades, onChange, error, label, tooltip } = useTradesPanel()

  return (
    <PanelContainer title={label} tooltip={tooltip} smallPadding>
      <div className='mt-[5px] flex items-center justify-between gap-2'>
        <Input
          className='text-[18px]'
          amount={totalTrades}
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

function FillDelayPanel() {
  const { fillDelay, onInputChange, onUnitSelect, error, label, tooltip } = useFillDelayPanel()
  const selected = useMemo(() => DEFAULT_DURATION_OPTIONS.find(it => it.value === fillDelay.unit), [fillDelay])

  return (
    <PanelContainer title={label} tooltip={tooltip} smallPadding>
      <div className='flex items-center justify-between gap-2'>
        <Input
          amount={fillDelay.value}
          setAmount={onInputChange}
          autoFocus={false}
          disabled={false}
          error={Boolean(error)}
          className='text-[18px]'
        />
        <SelectMenu items={DEFAULT_DURATION_OPTIONS} selected={selected} onSelect={it => onUnitSelect(it.value)} />
      </div>
    </PanelContainer>
  )
}

function PriceInput({ symbol, price, onChange, percentage, onPercentageChange, error, usd }) {
  const usdF = useFormatNumber({ value: usd, decimalScale: 2 })
  return (
    <div className='flex w-full items-stretch justify-between gap-2'>
      <div className='flex flex-1 items-center justify-between gap-2 rounded-lg bg-neutral-800 p-2'>
        <p className='text-sm font-medium text-neutral-300'>{symbol}</p>
        <div className='flex flex-1 flex-col items-end'>
          <Input
            amount={price}
            setAmount={onChange}
            autoFocus={false}
            disabled={false}
            error={Boolean(error)}
            className='flex-1 text-right text-[18px]'
          />
          <p className='text-[12px] font-medium text-neutral-300'>${usd ? usdF : '0'}</p>
        </div>
      </div>
      <div className='relative flex w-[100px] items-center gap-2 rounded-lg bg-neutral-800'>
        <Input
          amount={percentage}
          setAmount={onPercentageChange}
          autoFocus={false}
          disabled={false}
          error={Boolean(error)}
          className=' w-full  pl-5 pr-6 text-center text-[18px]'
          placeholder='0%'
        />
        {percentage && <p className='absolute right-2 text-[18px] font-medium text-neutral-300'>%</p>}
      </div>
    </div>
  )
}

function LimitPricePanel() {
  const {
    toToken,
    price,
    onChange,
    label,
    tooltip,
    error,
    onReset,
    percentage,
    onPercentageChange,
    isLimitPrice,
    toggleLimitPrice,
    usd,
    warning,
  } = useLimitPricePanel()
  const { modulePanel } = useTwapContext()

  return (
    <div className='flex w-full flex-col gap-2'>
      <div className='flex w-full items-center justify-between gap-2'>
        <div className='flex items-center gap-1'>
          {modulePanel !== Module.LIMIT && (
            <Toggle toggleId='limit-price-toggle' checked={isLimitPrice} onChange={toggleLimitPrice} />
          )}
          <Label text={label} tooltip={tooltip} />
        </div>
        {isLimitPrice && (
          <div className='cursor-pointer text-sm font-medium text-primary-600' onClick={onReset}>
            Set to default
          </div>
        )}
      </div>
      {isLimitPrice && (
        <PriceInput
          symbol={toToken?.symbol}
          price={price}
          onChange={onChange}
          percentage={percentage}
          onPercentageChange={onPercentageChange}
          error={error}
          usd={usd}
        />
      )}
      {warning && (
        <div className='flex items-start gap-2 rounded-lg bg-neutral-800 p-2'>
          <p className='flex-1 text-sm text-neutral-300'>
            {warning.text}{' '}
            <a href={warning.url} target='_blank' rel='noopener noreferrer' className='text-primary-600 underline'>
              Learn more
            </a>
          </p>
        </div>
      )}
    </div>
  )
}

function TriggerPricePanel() {
  const { toToken, price, onChange, label, tooltip, error, onReset, percentage, onPercentageChange, usd } =
    useTriggerPricePanel()
  const { modulePanel } = useTwapContext()

  if (modulePanel !== Module.STOP_LOSS && modulePanel !== Module.TAKE_PROFIT) return null

  return (
    <div className='flex w-full flex-col gap-2'>
      <div className='flex w-full items-center justify-between gap-2'>
        <Label text={label} tooltip={tooltip} />
        <div className='cursor-pointer text-sm font-medium text-primary-600' onClick={onReset}>
          Set to default
        </div>
      </div>
      <PriceInput
        symbol={toToken?.symbol}
        price={price}
        onChange={onChange}
        percentage={percentage}
        onPercentageChange={onPercentageChange}
        error={error}
        usd={usd}
      />
    </div>
  )
}

function PricePanelsHeader() {
  const { fromToken, isInverted, isMarketPrice, onInvert } = useInvertTradePanel()

  return (
    <div className='flex w-full items-center justify-between gap-4'>
      {!isMarketPrice ? (
        <p className='text-sm font-bold text-white'>
          {isInverted ? 'Buy' : 'Sell'} {fromToken?.symbol} at rate
        </p>
      ) : (
        <p className='text-sm font-bold text-white'>
          {isInverted ? 'Buy' : 'Sell'} {fromToken?.symbol} at best rate
        </p>
      )}
      <div className='flex rotate-90 items-center gap-2'>
        <TextIconButton Icon={SwitchVerticalIcon} onClick={onInvert} />
      </div>
    </div>
  )
}

function PricePanels() {
  return (
    <PanelContainer className='flex items-center justify-between gap-4'>
      <PricePanelsHeader />
      <TriggerPricePanel />
      <LimitPricePanel />
    </PanelContainer>
  )
}

function DisclaimerMessage() {
  const msg = useDisclaimerPanel()

  if (!msg) return null

  return (
    <PanelContainer className='flex flex-row items-start gap-2 border-none bg-neutral-800'>
      <InfoCircleWhite className='relative top-1 h-4 w-4' />
      <p className='flex-1 text-sm'>
        {msg.text}{' '}
        <a href={msg.url} target='_blank' rel='noopener noreferrer'>
          Learn more
        </a>
      </p>
    </PanelContainer>
  )
}

function ErrorMessage() {
  const error = useInputErrors()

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

export function Portal({ children, container }) {
  if (typeof document === 'undefined') return null // SSR safe
  return createPortal(children, container ?? document.body)
}

function ModuleInputs() {
  const { modulePanel } = useTwapContext()

  if (modulePanel === Module.TWAP) {
    return (
      <>
        <FillDelayPanel />
        <TradesAmountPanel />
      </>
    )
  }

  return <DurationPanel />
}

const onCopy = () => {
  toast.success('Copied to clipboard')
}

function TwapContent() {
  const { address: account, chainId } = useAccount()
  const { data } = useWalletClient()
  const { fromAsset, toAsset, modulePanel } = useTwapContext()
  const { amount } = useTypedSrcAmount()
  const { refetch: refetchBalances } = useUserBalances()
  const { priceProtection, slippage } = useSettings()

  const currencyIn = useCurrency(fromAsset ? fromAsset.address : undefined)

  const { data: bestQuote, isLoading: loadingQuote } = useBestQuote({
    assetIn: fromAsset,
    assetOut: toAsset,
    amountIn: tryParseAmount(amount?.toString(), currencyIn ?? undefined),
    fromAmount: amount?.toString(),
    slippage,
  })

  const srcToken = useMemo(() => parseAssetToTwapAsset(fromAsset), [fromAsset])
  const dstToken = useMemo(() => parseAssetToTwapAsset(toAsset), [toAsset])
  const marketReferencePrice = useMemo(
    () => ({
      value: bestQuote?.trade.outputAmount.numerator.toString(),
      isLoading: loadingQuote || !bestQuote,
    }),
    [loadingQuote, bestQuote],
  )

  return (
    <TWAP
      provider={data?.transport}
      partner={Partners.LYNEX}
      chainId={chainId}
      account={account}
      srcToken={srcToken}
      dstToken={dstToken}
      module={modulePanel}
      srcUsd1Token={fromAsset?.price}
      dstUsd1Token={toAsset?.price}
      srcBalance={fromAsset?.balance}
      dstBalance={toAsset?.balance}
      priceProtection={priceProtection}
      marketReferencePrice={marketReferencePrice}
      fee={0.25}
      refetchBalances={refetchBalances}
      components={{
        Button,
        Tooltip,
      }}
      callbacks={{
        onCopy,
      }}
      overrides={{
        minChunkSizeUsd: 5,
      }}
      useToken={useToken}
    >
      <div className='twap-container flex flex-col gap-3'>
        <>
          <div className='relative flex w-full flex-col items-end gap-1'>
            <TokenPanel isSrcToken />
            <SwitchTokens />
            <TokenPanel isSrcToken={false} />
          </div>
        </>
        <PricePanels />
        <ModuleInputs />
        <ErrorMessage />
        <SubmitOrderModal loadingQuote={loadingQuote} />
        <DisclaimerMessage />
        <Portal container={document.getElementById('twap-footer') ?? undefined}>
          <OrderHistoryPanel />
          <PoweredByOrbs />
        </Portal>
      </div>
    </TWAP>
  )
}

function TwapFooter() {
  return <div id='twap-footer' className='mt-[20px]' />
}

export { TwapFooter, TwapPanel }
