import { combineReducers, configureStore } from '@reduxjs/toolkit'
import { createTransform, FLUSH, PAUSE, PERSIST, persistReducer, PURGE, REGISTER, REHYDRATE } from 'redux-persist'
import createWebStorage from 'redux-persist/lib/storage/createWebStorage'
import { linea } from 'viem/chains'

import { CHAIN_CLAIM_GAS, SupportedChainIds } from '@/config/chains'
import { CHAIN_QUOTE_SOURCES, QuoteSource } from '@/config/routing'

import fusionReducer from './fusion/reducer'
import settingsReducer from './settings/reducer'
import transactionsReducer from './transactions/reducer'

const createNoopStorage = () => ({
  getItem(_key: string) {
    return Promise.resolve(null)
  },
  setItem(_key: string, value: any) {
    return Promise.resolve(value)
  },
  removeItem(_key: string) {
    return Promise.resolve()
  },
})

// Create transform to clean up quote sources during rehydration
const cleanupQuoteSourcesTransform = createTransform(
  // transform state on its way to being serialized and persisted
  (inboundState: any) => inboundState,
  // transform state being rehydrated
  (outboundState: any) => {
    // If there's no outboundState or no enabledQuoteSources, return state as-is
    if (!outboundState || !outboundState.enabledQuoteSources) {
      return outboundState
    }

    try {
      const cleanedSources = Object.entries(outboundState.enabledQuoteSources).reduce(
        (acc, [chainId, sources]: [string, QuoteSource[]]) => {
          // Ensure sources is an array, if not return empty array
          const currentSources = Array.isArray(sources) ? sources : []

          const chainConfig = CHAIN_QUOTE_SOURCES[Number(chainId) as SupportedChainIds] || []
          const availableSources = chainConfig.map(({ source }) => source)

          // Keep only sources that are in user's selection AND still available in config
          const existingSources = currentSources.filter(source => availableSources.includes(source))

          // Only add new sources (ones that weren't in user's previous selection)
          const newSources = chainConfig
            .filter(
              ({ source, enabled }) =>
                enabled && // source is enabled by default
                !currentSources.includes(source), // user hasn't made a choice about this source yet
            )
            .map(({ source }) => source)

          return {
            ...acc,
            [chainId]: [...existingSources, ...newSources],
          }
        },
        {},
      )

      return {
        ...outboundState,
        enabledQuoteSources: cleanedSources,
      }
    } catch (error) {
      // If anything fails, return original state
      console.warn('Failed to clean up quote sources:', error)
      return outboundState
    }
  },
  { whitelist: ['settings'] },
)

// Add a new transform to update claim gas values
const updateClaimGasTransform = createTransform(
  // transform state on its way to being serialized and persisted
  (inboundState: any) => inboundState,
  // transform state being rehydrated
  (outboundState: any) => {
    // If there's no outboundState or no claimGas, return state as-is
    if (!outboundState || !outboundState.claimGas) {
      return outboundState
    }

    try {
      // Create a new claimGas object with updated values
      const updatedClaimGas = { ...outboundState.claimGas }

      // For each chain, check if the stored value is the old one and needs updating
      Object.keys(CHAIN_CLAIM_GAS).forEach(chainId => {
        const numericChainId = Number(chainId) as SupportedChainIds

        // For Linea specifically, check if it has the old value ('7000000')
        if (numericChainId === linea.id && updatedClaimGas[chainId] === '7000000') {
          updatedClaimGas[chainId] = CHAIN_CLAIM_GAS[numericChainId]
        }
      })

      return {
        ...outboundState,
        claimGas: updatedClaimGas,
      }
    } catch (error) {
      // If anything fails, return original state
      console.warn('Failed to update claim gas values:', error)
      return outboundState
    }
  },
  { whitelist: ['settings'] },
)

const storage = typeof window !== 'undefined' ? createWebStorage('local') : createNoopStorage()
const PERSISTED_KEYS = ['transactions', 'settings']

const persistConfig = {
  key: 'primary',
  whitelist: PERSISTED_KEYS,
  blacklist: [],
  storage,
  version: 1,
  transforms: [cleanupQuoteSourcesTransform, updateClaimGasTransform], // Add the new transform
}

const persistedReducer = persistReducer(
  persistConfig,
  combineReducers({
    settings: settingsReducer,
    transactions: transactionsReducer,
    fusion: fusionReducer,
  }),
)

export type RootState = ReturnType<typeof persistedReducer>

export function makeStore() {
  return configureStore({
    reducer: persistedReducer,
    middleware: getDefaultMiddleware =>
      getDefaultMiddleware({
        thunk: true,
        serializableCheck: {
          ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
        },
      }),
    devTools: process.env.NODE_ENV === 'development',
  })
}

// eslint-disable-next-line import/no-mutable-exports
let store: ReturnType<typeof makeStore> | undefined

export const initializeStore = () => {
  let _store = store ?? makeStore()

  // After navigating to a page with an initial Redux state, merge that state
  // with the current state in the store, and create a new store
  if (store) {
    _store = makeStore()
    // Reset the current store
    store = undefined
  }

  // For SSG and SSR always create a new store
  if (typeof window === 'undefined') return _store

  // Create the store once in the client
  if (!store) {
    store = _store
  }

  return _store
}

store = initializeStore()

export default store
