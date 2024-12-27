import { createAction } from '@reduxjs/toolkit'

import { SupportedChainsIds } from '@/constant'

export const switchNetwork = createAction<SupportedChainsIds>('settings/switchNetwork')
export const openWallet = createAction<SupportedChainsIds>('settings/openWallet')
export const closeWallet = createAction<SupportedChainsIds>('settings/closeWallet')
export const updateSlippage = createAction<SupportedChainsIds>('settings/updateSlippage')
export const updateDeadline = createAction<SupportedChainsIds>('settings/updateDeadline')
export const updateLocale = createAction<string>('settings/updateLocale')
