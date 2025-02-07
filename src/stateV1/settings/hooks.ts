import { useCallback, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useChainId } from 'wagmi'

import { SupportedChainIds } from '@/config/chains'
import { CHAIN_QUOTE_SOURCES, QuoteSource } from '@/config/routing'
import { LOCALES } from '@/constant'
import { RootState } from '@/stateV1'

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
  const { slippage, deadline } = useSelector((state: RootState) => state.settings)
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

  return { slippage, deadline, updateSlippage: _updateSlippage, updateDeadline: _updateDeadline }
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
  const { enabledQuoteSources } = useSelector((state: RootState) => state.settings)

  const toggleSource = useCallback(
    (source: QuoteSource) => {
      dispatch(toggleQuoteSource({ chainId, source }))
    },
    [dispatch, chainId],
  )

  const resetToDefault = useCallback(() => {
    dispatch(resetQuoteSources(chainId))
  }, [dispatch, chainId])

  // Get available sources for current chain
  const availableSources = CHAIN_QUOTE_SOURCES[chainId] || []

  // Get enabled sources for current chain, fallback to default enabled sources if state not set
  const enabledSources =
    enabledQuoteSources[chainId] ||
    CHAIN_QUOTE_SOURCES[chainId]?.filter(({ enabled }) => enabled)?.map(({ source }) => source) ||
    []

  return {
    availableSources,
    enabledSources,
    toggleSource,
    resetToDefault,
  }
}
