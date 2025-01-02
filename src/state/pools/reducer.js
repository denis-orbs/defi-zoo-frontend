/* eslint-disable no-param-reassign */
import { createReducer } from '@reduxjs/toolkit'

import { SUPPORTED_CHAIN_IDS } from '@/config/types'

import { updatePools } from './actions'

export const initialState = {
  data: Object.fromEntries(SUPPORTED_CHAIN_IDS.map(chainId => [chainId, []])),
}

export default createReducer(initialState, builder =>
  builder.addCase(updatePools, (state, { payload }) => {
    const { pools, chainId } = payload
    return {
      ...state,
      data: {
        ...state.data,
        [chainId]: pools,
      },
    }
  }),
)
