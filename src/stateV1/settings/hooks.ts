import { useCallback, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useChainId } from 'wagmi'
import { linea } from 'wagmi/chains'

import { CHAIN_CLAIM_GAS, SupportedChainIds } from '@/config/chains'
import { CHAIN_QUOTE_SOURCES, QuoteSource } from '@/config/routing'
import { LOCALES } from '@/constant'
import { RootState } from '@/stateV1'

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

export const useWalletModal = () => {
  const { isWalletOpen } = useSelector((state: RootState) => state.settings)
  const dispatch = useDispatch()

  const closeWalletModal = useCallback(() => {
    dispatch(closeWallet())
  }, [dispatch])

  const openWalletModal = useCallback(() => {
    dispatch(openWallet())
  }, [dispatch])

  return { isWalletOpen, openWalletModal, closeWalletModal }
}

export const useSettings = () => {
  const { slippage, deadline, priceProtection } = useSelector((state: RootState) => state.settings)
  const dispatch = useDispatch()

  const _updateSlippage = useCallback(
    val => {
      dispatch(updateSlippage(val))
    },
    [dispatch],
  )

  const _updateDeadline = useCallback(
    val => {
      dispatch(updateDeadline(val))
    },
    [dispatch],
  )
  const _updatePriceProtection = useCallback(
    val => {
      dispatch(updatePriceProtection(val))
    },
    [dispatch],
  )

  return {
    slippage,
    deadline,
    priceProtection,
    updateSlippage: _updateSlippage,
    updateDeadline: _updateDeadline,
    updatePriceProtection: _updatePriceProtection,
  }
}

export const useLocaleSettings = () => {
  const dispatch = useDispatch()

  const { locale } = useSelector((state: RootState) => state.settings)

  useEffect(() => {
    const lcLocale = localStorage.getItem('defizoo-locale') || LOCALES.en
    dispatch(updateLocale(lcLocale))
  }, [dispatch])

  const updateLanguage = useCallback(
    val => {
      dispatch(updateLocale(val))
      if (typeof window !== 'undefined') {
        localStorage.setItem('defizoo-locale', val)
      }
    },
    [dispatch],
  )

  return { locale, updateLanguage }
}

export const useChartSettings = () => {
  const { showChart } = useSelector((state: RootState) => state.settings)
  const dispatch = useDispatch()

  const toggleChartDisplay = useCallback(() => {
    dispatch(toggleChart())
  }, [dispatch])

  return { showChart, toggleChartDisplay }
}

export const useQuoteSourceSettings = () => {
  const rawChainId = useChainId()
  const chainId = rawChainId as SupportedChainIds
  const dispatch = useDispatch()

  // Add multiple levels of safety
  const settings = useSelector((state: RootState) => state.settings)

  // Get available sources for current chain with safety check
  const availableSources = CHAIN_QUOTE_SOURCES[chainId] ?? []

  // Get default enabled sources for current chain
  const defaultEnabledSources = availableSources.filter(({ enabled }) => enabled).map(({ source }) => source)

  // Get enabled sources with multiple fallback levels
  const chainEnabledSources = settings?.enabledQuoteSources?.[chainId]
  const enabledSources = chainEnabledSources ?? defaultEnabledSources

  const toggleSource = useCallback(
    (source: QuoteSource) => {
      dispatch(toggleQuoteSource({ chainId, source }))
    },
    [dispatch, chainId],
  )

  const resetToDefault = useCallback(() => {
    dispatch(resetQuoteSources(chainId))
  }, [dispatch, chainId])

  return {
    availableSources,
    enabledSources,
    toggleSource,
    resetToDefault,
  }
}

export const useClaimGasSettings = () => {
  const rawChainId = useChainId()
  const chainId = rawChainId as SupportedChainIds
  const dispatch = useDispatch()

  // Only use state value for Linea, otherwise use default from config
  const claimGas = useSelector((state: RootState) => {
    // For Linea, use the state value if it exists
    if (chainId === linea.id) {
      return state?.settings?.claimGas?.[chainId] ?? CHAIN_CLAIM_GAS[chainId].toString()
    }
    // For all other chains, always use the default value
    return CHAIN_CLAIM_GAS[chainId].toString()
  })

  const _updateClaimGas = useCallback(
    (gas: string) => {
      dispatch(updateClaimGas({ chainId, gas }))
    },
    [dispatch, chainId],
  )

  return { claimGas, updateClaimGas: _updateClaimGas }
}

export const useInfiniteApprovals = () => {
  const { infiniteApprovals } = useSelector((state: RootState) => state.settings)
  const dispatch = useDispatch()

  const toggleInfiniteApprovalsSettings = useCallback(() => {
    dispatch(toggleInfiniteApprovals())
  }, [dispatch])

  return { infiniteApprovals, toggleInfiniteApprovalsSettings }
}
