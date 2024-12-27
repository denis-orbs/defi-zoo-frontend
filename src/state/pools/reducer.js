/* eslint-disable no-param-reassign */
import { createReducer } from '@reduxjs/toolkit'
import { bsc, opBNB } from 'viem/chains'

import { updatePools } from './actions'

export const initialState = {
  data: {
    [bsc.id]: [],
    [opBNB.id]: [],
  },
}

export default createReducer(initialState, builder =>
  builder.addCase(updatePools, (state, { payload }) => {
    const { pools, networkId } = payload
    return {
      ...state,
      data: {
        ...state.data,
        [networkId]: pools,
      },
    }
  }),
)
