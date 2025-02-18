'use client'

/* eslint-disable simple-import-sort/imports */
import React, { useCallback, useMemo, useState } from 'react'
import { useAccount, useWalletClient } from 'wagmi'
import { useConnectModal } from '@rainbow-me/rainbowkit'
import TokenModal from '@/modules/TokenModal'
import { useAssets, useUserBalances } from '@/state/assets'
import './index.css'
import { Configs, Widget, WidgetProvider } from '@orbs-network/twap-ui'
import Modal from '@/components/modal'
import { useBestQuote } from '@/state/quotes/hooks'
import { tryParseAmount } from '@/lib/fusion'
import { useCurrency } from '@/hooks/fusion/Tokens'
import { useSettings } from '@/stateV1/settings/hooks'
import CustomTooltip from '@/components/tooltip'
import { InfoIcon } from '@/svgs'
import { EmphasisButton } from '@/components/buttons/Button'
import Toggle from '@/components/toggle'
import { zeroAddress } from 'viem'
import { useTranslations } from 'next-intl'
import Selection from '@/components/selection'
import Box from '@/components/box'
import TxnSettings from '../SettingsModal'

const configs = [Configs.Lynex]

const translations = {
  outAmountLoading: 'Fetching Quote...',
}

const parseAsset = asset => {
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

    return parseAsset(asset)
  }, [address, assets])
}

function TwapModal({ isOpen, onClose, title, children }) {
  return (
    <Modal width={500} isOpen={isOpen} closeModal={onClose} title={title}>
      <div className='twap-modal-content'>{children}</div>
    </Modal>
  )
}

function TokensListModal({ isOpen, onClose, onSelect, title }) {
  return <TokenModal title={title} popup={isOpen} setPopup={onClose} setSelectedAsset={onSelect} />
}

function TwapTooltip({ tooltipText }) {
  const [id] = useState(Math.random().toString(36).substring(7))
  return (
    <>
      <InfoIcon className='ml-[6px] h-4 w-4 stroke-neutral-400' data-tooltip-id={id} />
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

function TwapButton({ children, onClick, disabled, loading }) {
  return (
    <EmphasisButton className='mt-3 w-full' isLoading={loading} disabled={disabled} onClick={onClick}>
      {children}
    </EmphasisButton>
  )
}

const uiPreferences = {
  message: {
    errorIcon: <InfoIcon className='h-4 w-4 stroke-error-600' />,
  },
  usd: {
    prefix: '$',
  },
}

function Twap({ fromAsset, toAsset, setFromAddress, setToAddress, limit, title, swapTypeSelections }) {
  const { address: account, chainId } = useAccount()
  const { slippage } = useSettings()
  const t = useTranslations()
  const { openConnectModal } = useConnectModal()
  const { data } = useWalletClient()
  const { refetch: refetchBalances } = useUserBalances()

  const currencyIn = useCurrency(fromAsset ? fromAsset.address : undefined)
  const parsedAmount = tryParseAmount('1', currencyIn ?? undefined)
  const onSrcTokenSelect = useCallback(asset => setFromAddress(asset.address), [setFromAddress])
  const onDstTokenSelect = useCallback(asset => setToAddress(asset.address), [setToAddress])

  const { data: bestQuote, isLoading: loadingQuote } = useBestQuote({
    assetIn: fromAsset,
    assetOut: toAsset,
    amountIn: parsedAmount,
    fromAmount: '1',
    slippage,
  })

  const connect = useCallback(() => openConnectModal(), [openConnectModal])

  const onSwitchTokens = useCallback(() => {
    setFromAddress(toAsset.address)
    setToAddress(fromAsset.address)
  }, [fromAsset, setFromAddress, setToAddress, toAsset])

  const config = useMemo(() => configs.find(it => it.chainId === chainId) || configs[0], [chainId])
  const srcToken = useMemo(() => parseAsset(fromAsset), [fromAsset])
  const dstToken = useMemo(() => parseAsset(toAsset), [toAsset])
  const marketPrice = bestQuote?.trade.outputAmount.numerator.toString()

  return (
    <WidgetProvider
      config={config}
      walletClientTransport={data?.transport}
      account={account}
      srcToken={srcToken}
      dstToken={dstToken}
      isLimitPanel={limit}
      srcUsd1Token={fromAsset?.price}
      dstUsd1Token={toAsset?.price}
      srcBalance={fromAsset?.balance}
      dstBalance={toAsset?.balance}
      marketPrice={marketPrice}
      marketPriceLoading={loadingQuote}
      chainId={chainId}
      isExactAppoval
      translations={translations}
      components={{ TokensListModal, Modal: TwapModal, Tooltip: TwapTooltip, Button: TwapButton, Toggle }}
      useToken={useToken}
      uiPreferences={uiPreferences}
      minChunkSizeUsd={10}
      actions={{
        onSwitchTokens,
        onSrcTokenSelect,
        onDstTokenSelect,
        onConnect: connect,
        refetchBalances,
      }}
    >
      <div className='w-full min-w-0 md:w-[448px] 2xl:w-[480px]'>
        <Selection className='mb-5 w-full' isFull data={swapTypeSelections} />
        <Box className='w-full max-w-[480px]'>
          <div className='mb-3 flex items-center justify-between'>
            <h2>{t(title)}</h2>
            <div className='flex items-center gap-2'>
              <TxnSettings />
            </div>
          </div>
          <div className='twap-container'>
            <Content isLimit={limit} />
            <Widget.ErrorMessage />
            <Widget.ShowConfirmationButton />
          </div>
        </Box>
        <Widget.PoweredByOrbs />
        <Widget.Orders />
        <Widget.LimitPriceWarning />
      </div>
    </WidgetProvider>
  )
}

function TokenPanel({ isSrcToken }) {
  return (
    <Widget.TokenPanel isSrcToken={Boolean(isSrcToken)}>
      <Widget.TokenPanel.BalanceSelect />
      <div className='twap-panel-body'>
        <div className='twap-token-panel-top'>
          <Widget.TokenPanel.Input />
          <Widget.TokenPanel.Select />
        </div>
        <div className='twap-token-panel-bottom'>
          <Widget.TokenPanel.Usd />
          <Widget.TokenPanel.Balance prefix={<span> Balance: </span>} />
        </div>
      </div>
    </Widget.TokenPanel>
  )
}

function Content({ isLimit }) {
  return (
    <>
      <InputsPanel />
      {isLimit ? (
        <Widget.DurationPanel>
          <Widget.DurationPanel.Main className='twap-panel-body' />
        </Widget.DurationPanel>
      ) : (
        <div className='twap-inputs'>
          <Widget.FillDelayPanel>
            <Widget.FillDelayPanel.Main className='twap-panel-body' />
          </Widget.FillDelayPanel>
          <Widget.TradesAmountPanel>
            <Widget.TradesAmountPanel.Main className='twap-panel-body' />
          </Widget.TradesAmountPanel>
        </div>
      )}
    </>
  )
}

function InputsPanel() {
  return (
    <>
      <div className='twap-inputs-panel'>
        <Widget.PriceSwitch />
      </div>
      <LimitPrice />
      <div>
        <TokenPanel isSrcToken />
        <Widget.SwitchTokens />
        <TokenPanel isSrcToken={false} />
      </div>
    </>
  )
}

function LimitPrice() {
  return (
    <Widget.LimitPricePanel>
      <Widget.LimitPricePanel.Main className='twap-panel-body' />
    </Widget.LimitPricePanel>
  )
}

export { Twap }
