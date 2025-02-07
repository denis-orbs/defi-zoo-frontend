import { createAction } from '@reduxjs/toolkit'

import { SupportedChainIds } from '@/config/chains'
import { QuoteSource } from '@/config/routing'

export const openWallet = createAction<SupportedChainIds>('settings/openWallet')
export const closeWallet = createAction<SupportedChainIds>('settings/closeWallet')
export const updateSlippage = createAction<SupportedChainIds>('settings/updateSlippage')
export const updateDeadline = createAction<SupportedChainIds>('settings/updateDeadline')
export const updateLocale = createAction<string>('settings/updateLocale')
export const toggleChart = createAction('settings/toggleChart')

export const toggleQuoteSource = createAction<{
  chainId: SupportedChainIds
  source: QuoteSource
}>('settings/toggleQuoteSource')

export const resetQuoteSources = createAction<SupportedChainIds>('settings/resetQuoteSources')
