/* eslint-disable no-param-reassign */
import { createReducer } from '@reduxjs/toolkit'

import { SupportedChainIds } from '@/config/chains'
import { CHAIN_QUOTE_SOURCES, QuoteSource } from '@/config/routing'
import { LOCALES } from '@/constant'

import {
  closeWallet,
  openWallet,
  resetQuoteSources,
  toggleChart,
  toggleQuoteSource,
  updateDeadline,
  updateLocale,
  updateSlippage,
} from './actions'

interface SettingsState {
  isWalletOpen: boolean
  slippage: number
  deadline: number
  locale: (typeof LOCALES)[keyof typeof LOCALES]
  showChart: boolean
  enabledQuoteSources: Record<SupportedChainIds, QuoteSource[]>
}

export const initialState: SettingsState = {
  isWalletOpen: false,
  slippage: 0.5,
  deadline: 20,
  locale: LOCALES.en,
  showChart: true,
  enabledQuoteSources: Object.entries(CHAIN_QUOTE_SOURCES).reduce(
    (acc, [chainId, sources]) => ({
      ...acc,
      [chainId]: sources.filter(({ enabled }) => enabled).map(({ source }) => source),
    }),
    {} as Record<SupportedChainIds, QuoteSource[]>,
  ),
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
    })),
)
