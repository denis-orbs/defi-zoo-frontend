import { useCallback, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import { LOCALES } from '@/constant'
import { RootState } from '@/stateV1'

import { closeWallet, openWallet, toggleChart, updateDeadline, updateLocale, updateSlippage } from './actions'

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
