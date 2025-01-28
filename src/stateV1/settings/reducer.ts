/* eslint-disable no-param-reassign */
import { createReducer } from '@reduxjs/toolkit'

import { LOCALES } from '@/constant'

import { closeWallet, openWallet, toggleChart, updateDeadline, updateLocale, updateSlippage } from './actions'

interface SettingsState {
  isWalletOpen: boolean
  slippage: number
  deadline: number
  locale: (typeof LOCALES)[keyof typeof LOCALES]
  showChart: boolean
}

export const initialState: SettingsState = {
  // NEXT_PUBLIC_DEFAULT_CHAIN_ID
  isWalletOpen: false,
  slippage: 0.5,
  deadline: 20,
  locale: LOCALES.en,
  showChart: true,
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
    })),
)
