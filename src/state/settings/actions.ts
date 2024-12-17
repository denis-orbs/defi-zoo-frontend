import { createAction } from '@reduxjs/toolkit'
import { ChainId } from 'thena-sdk-core'

export const switchNetwork = createAction<ChainId>('settings/switchNetwork')
export const openWallet = createAction<ChainId>('settings/openWallet')
export const closeWallet = createAction<ChainId>('settings/closeWallet')
export const updateSlippage = createAction<ChainId>('settings/updateSlippage')
export const updateDeadline = createAction<ChainId>('settings/updateDeadline')
export const updateLocale = createAction<string>('settings/updateLocale')
