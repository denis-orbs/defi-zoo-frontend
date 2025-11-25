/* eslint-disable no-param-reassign */
import { createReducer } from '@reduxjs/toolkit'

import { CHAIN_CLAIM_GAS, SupportedChainIds } from '@/config/chains'
import { CHAIN_QUOTE_SOURCES, QuoteSource } from '@/config/routing'

import {
  closeWallet,
  openWallet,
  resetQuoteSources,
  toggleChart,
  toggleInfiniteApprovals,
  toggleQuoteSource,
  updateClaimGas,
  updateDeadline,
  updateLocale,
  updatePriceProtection,
  updateSlippage,
} from './actions'

// Create initial enabled quote sources
const initialEnabledQuoteSources = Object.keys(CHAIN_QUOTE_SOURCES).reduce((acc, chainId) => {
  const numericChainId = Number(chainId) as SupportedChainIds
  return {
    ...acc,
    [chainId]: CHAIN_QUOTE_SOURCES[numericChainId]?.filter(({ enabled }) => enabled)?.map(({ source }) => source) || [],
  }
}, {})

// Create initial claim gas settings
const initialClaimGas = Object.keys(CHAIN_QUOTE_SOURCES).reduce((acc, chainId) => {
  const numericChainId = Number(chainId) as SupportedChainIds
  return {
    ...acc,
    [chainId]: CHAIN_CLAIM_GAS[numericChainId].toString(),
  }
}, {})

export interface SettingsState {
  isWalletOpen: boolean
  slippage: number
  priceProtection: number
  deadline: number
  locale: string
  showChart: boolean
  enabledQuoteSources: Record<number, QuoteSource[]>
  claimGas: Record<number, string>
  infiniteApprovals: boolean
}

const initialState: SettingsState = {
  isWalletOpen: false,
  slippage: 0.5,
  priceProtection: 3,
  deadline: 20,
  locale: 'en',
  showChart: true,
  enabledQuoteSources: initialEnabledQuoteSources,
  claimGas: initialClaimGas,
  infiniteApprovals: false,
}

export default createReducer(initialState, builder =>
  builder
    .addCase(openWallet, state => ({
      ...state,
      isWalletOpen: true,
    }))
    .addCase(closeWallet, state => ({
      ...state,
      isWalletOpen: false,
    }))
    .addCase(updateSlippage, (state, { payload }) => ({
      ...state,
      slippage: payload,
    }))
    .addCase(updateDeadline, (state, { payload }) => ({
      ...state,
      deadline: payload,
    }))
    .addCase(updateLocale, (state, { payload }) => ({
      ...state,
      locale: payload,
    }))
    .addCase(toggleChart, state => ({
      ...state,
      showChart: !state.showChart,
    }))
    .addCase(toggleInfiniteApprovals, state => ({
      ...state,
      infiniteApprovals: !state.infiniteApprovals,
    }))
    .addCase(toggleQuoteSource, (state, { payload: { chainId, source } }) => {
      const chainSources = state?.enabledQuoteSources?.[chainId] || []

      // Only allow toggling if source is still in default list
      if (!CHAIN_QUOTE_SOURCES[chainId]?.some(s => s.source === source)) {
        return state
      }

      const newSources = chainSources.includes(source)
        ? chainSources.filter(s => s !== source)
        : [...chainSources, source]

      return {
        ...state,
        enabledQuoteSources: {
          ...state.enabledQuoteSources,
          [chainId]: newSources,
        },
      }
    })
    .addCase(resetQuoteSources, (state, { payload: chainId }) => ({
      ...state,
      enabledQuoteSources: {
        ...state.enabledQuoteSources,
        [chainId]: CHAIN_QUOTE_SOURCES[chainId]?.filter(({ enabled }) => enabled)?.map(({ source }) => source) || [],
      },
    }))
    .addCase(updateClaimGas, (state, { payload: { chainId, gas } }) => ({
      ...state,
      claimGas: {
        ...state.claimGas,
        [chainId]: gas,
      },
    }))
    .addCase(updatePriceProtection, (state, { payload }) => ({
      ...state,
      priceProtection: payload,
    })),
)
