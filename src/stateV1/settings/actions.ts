import { createAction } from '@reduxjs/toolkit'

import { SupportedChainIds } from '@/config/chains'
import { QuoteSource } from '@/config/routing'

export const openWallet = createAction('settings/openWallet')
export const closeWallet = createAction('settings/closeWallet')
export const updateSlippage = createAction<number>('settings/updateSlippage')
export const updateDeadline = createAction<number>('settings/updateDeadline')
export const updateLocale = createAction<string>('settings/updateLocale')
export const toggleChart = createAction('settings/toggleChart')
export const toggleInfiniteApprovals = createAction('settings/toggleInfiniteApprovals')
export const updatePriceProtection = createAction<number>('settings/updatePriceProtection')

export const toggleQuoteSource = createAction<{
  chainId: SupportedChainIds
  source: QuoteSource
}>('settings/toggleQuoteSource')

export const resetQuoteSources = createAction<SupportedChainIds>('settings/resetQuoteSources')

export const updateClaimGas = createAction<{
  chainId: SupportedChainIds
  gas: string
}>('settings/updateClaimGas')
