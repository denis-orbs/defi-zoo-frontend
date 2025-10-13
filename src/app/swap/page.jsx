'use client'

/* eslint-disable simple-import-sort/imports */
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useState, useCallback } from 'react'
import { SWAP_TYPES } from '@/constant'
import { useWrapNativeToken, useUnwrapNativeToken, useUserBalances } from '@/state/assets'
import { useChainId } from 'wagmi'
import { CONTRACTS } from '@/config'
import { NATIVE_CURRENCY, STABLECOINS } from '@/config/tokens'
import { isFeatureEnabled, FeatureFlag } from '@/config/featureFlag'
import { plasma } from '@/config/chains'
import UniswapIFrame from './uniswap/UniswapIFrame'
import Swap from './Swap'

export default function SwapPage() {
  const searchParams = useSearchParams()
  const [swapType, setSwapType] = useState(SWAP_TYPES.SWAP)
  const [fromAsset, setFromAsset] = useState(null)
  const [toAsset, setToAsset] = useState(null)
  const [fromAddress, setFromAddress] = useState(null)
  const [toAddress, setToAddress] = useState(null)
  const chainId = useChainId()
  const { push } = useRouter()
  const { data: assets } = useUserBalances()
  const { mutate: onWrap, isPending: wrapPending } = useWrapNativeToken()
  const { mutate: onUnwrap, isPending: unwrapPending } = useUnwrapNativeToken()

  const uniswapEnabled = isFeatureEnabled(chainId, FeatureFlag.Uniswap)

  // // Move all browser API usage into useEffect
  useEffect(() => {
    // Handle URL params after mount
    const swapTypeParam = searchParams?.get('swapType')
    if (swapTypeParam) {
      setSwapType(swapTypeParam)
    }
  }, [searchParams])

  // Modify this useEffect to only set defaults if there are no URL parameters
  useEffect(() => {
    const inputCurrency = searchParams.get('inputCurrency')
    const outputCurrency = searchParams.get('outputCurrency')

    // Only set defaults if both parameters are missing
    if (!inputCurrency && !outputCurrency) {
      if (chainId === plasma.id) {
        const usdt = STABLECOINS[chainId]?.USDT?.address
        const inx = CONTRACTS.protocolToken[chainId]
        if (usdt && inx) {
          setFromAddress(usdt)
          setToAddress(inx)
          push(`/swap?inputCurrency=${usdt}&outputCurrency=${inx}&swapType=${swapType}`)
          return
        }
      }
      const protocolTokenIsLive = isFeatureEnabled(chainId, FeatureFlag.ProtocolTokenIsLive)

      if (protocolTokenIsLive) {
        // Default to native currency → protocol token when protocol token is live
        setFromAddress(NATIVE_CURRENCY[chainId].symbol)
        setToAddress(CONTRACTS.protocolToken[chainId])
      } else {
        // Default to stablecoin → native currency when protocol token is not live
        const availableStablecoins = STABLECOINS[chainId]
        const defaultStablecoin = availableStablecoins
          ? Object.values(availableStablecoins)[0]?.address
          : NATIVE_CURRENCY[chainId].symbol

        setFromAddress(defaultStablecoin)
        setToAddress(NATIVE_CURRENCY[chainId].symbol) // Native as output
      }

      push(`/swap?swapType=${swapType}`)
    } else {
      setFromAddress(inputCurrency)
      setToAddress(outputCurrency)
    }
  }, [chainId, push, swapType, searchParams])

  useEffect(() => {
    if (!assets || !assets.length) return
    const inputCurrency = searchParams.get('inputCurrency')
    const outputCurrency = searchParams.get('outputCurrency')

    const nativeAsset = assets.find(asset => asset.isNative)
    const isInputNative = inputCurrency?.toLowerCase() === NATIVE_CURRENCY[chainId].symbol.toLowerCase()
    const isOutputNative = outputCurrency?.toLowerCase() === NATIVE_CURRENCY[chainId].symbol.toLowerCase()

    // Prevent same token selection
    if (isInputNative && isOutputNative) {
      const protocolTokenIsLive = isFeatureEnabled(chainId, FeatureFlag.ProtocolTokenIsLive)
      if (protocolTokenIsLive) {
        setFromAddress(NATIVE_CURRENCY[chainId].symbol)
        setToAddress(CONTRACTS.protocolToken[chainId])
      } else {
        // When protocol token isn't live, default to stablecoin → native
        const availableStablecoins = STABLECOINS[chainId]
        const defaultStablecoin = availableStablecoins
          ? Object.values(availableStablecoins)[0]?.address
          : NATIVE_CURRENCY[chainId].symbol

        setFromAddress(defaultStablecoin)
        setToAddress(NATIVE_CURRENCY[chainId].symbol) // Native as output
      }
      return
    }

    // Handle token selection based on URL parameters
    const from = isInputNative
      ? { ...nativeAsset, address: NATIVE_CURRENCY[chainId].symbol }
      : inputCurrency
        ? assets.find(asset => asset.address.toLowerCase() === inputCurrency.toLowerCase())
        : null
    const to = isOutputNative
      ? { ...nativeAsset, address: NATIVE_CURRENCY[chainId].symbol }
      : outputCurrency
        ? assets.find(asset => asset.address.toLowerCase() === outputCurrency.toLowerCase())
        : null

    // If both tokens are the same, adjust one of them
    if (from && to && from.address.toLowerCase() === to.address.toLowerCase()) {
      setFromAddress(from.address)
      setToAddress(CONTRACTS.protocolToken[chainId])
      return
    }

    // Handle various token selection scenarios
    if (from && to) {
      setFromAsset(from)
      setToAsset(to)
      if (!fromAddress) setFromAddress(from.address)
      if (!toAddress) setToAddress(to.address)
    } else if (!from && to) {
      // Use native token as default "from" regardless of protocol token status
      setFromAddress(NATIVE_CURRENCY[chainId].symbol)
    } else if (from && !to) {
      // Set default "to" token based on protocol token availability
      const protocolTokenIsLive = isFeatureEnabled(chainId, FeatureFlag.ProtocolTokenIsLive)
      if (protocolTokenIsLive) {
        setToAddress(CONTRACTS.protocolToken[chainId])
      } else {
        // When protocol token isn't live, set "to" to native currency
        setToAddress(NATIVE_CURRENCY[chainId].symbol)
      }
    } else {
      // Set default pair based on protocol token availability
      const protocolTokenIsLive = isFeatureEnabled(chainId, FeatureFlag.ProtocolTokenIsLive)
      // Ionex (Plasma) default when neither token is resolved (e.g., after chain change)
      if (chainId === plasma.id) {
        const usdt = STABLECOINS[chainId]?.USDT?.address
        const inx = CONTRACTS.protocolToken[chainId]
        if (usdt && inx) {
          setFromAddress(usdt)
          setToAddress(inx)
          return
        }
      }
      if (protocolTokenIsLive) {
        setFromAddress(NATIVE_CURRENCY[chainId].symbol)
        setToAddress(CONTRACTS.protocolToken[chainId])
      } else {
        const availableStablecoins = STABLECOINS[chainId]
        const defaultStablecoin = availableStablecoins
          ? Object.values(availableStablecoins)[0]?.address
          : CONTRACTS.protocolToken[chainId]

        setFromAddress(defaultStablecoin)
        setToAddress(NATIVE_CURRENCY[chainId].symbol) // Native as output
      }
    }
  }, [assets, searchParams, fromAddress, toAddress, chainId])

  useEffect(() => {
    if (!fromAddress || !toAddress) {
      if (swapType) {
        push(`/swap?swapType=${swapType}`)
      }
      return
    }
    push(`/swap?inputCurrency=${fromAddress}&outputCurrency=${toAddress}&swapType=${swapType}`)
  }, [push, fromAddress, toAddress, swapType])

  const isWrap = useMemo(() => {
    if (
      fromAsset &&
      toAsset &&
      fromAsset.address === NATIVE_CURRENCY[chainId].symbol &&
      CONTRACTS.wrappedNative[fromAsset.chainId] &&
      toAsset.address.toLowerCase() === CONTRACTS.wrappedNative[fromAsset.chainId].toLowerCase()
    ) {
      return true
    }
    return false
  }, [fromAsset, toAsset, chainId])

  const isUnwrap = useMemo(() => {
    if (
      fromAsset &&
      toAsset &&
      toAsset.address === NATIVE_CURRENCY[chainId].symbol &&
      CONTRACTS.wrappedNative[fromAsset.chainId] &&
      fromAsset.address.toLowerCase() === CONTRACTS.wrappedNative[fromAsset.chainId].toLowerCase()
    ) {
      return true
    }
    return false
  }, [fromAsset, toAsset, chainId])

  const handleFromAddressChange = useCallback(asset => {
    setFromAddress(asset.isNative ? asset.symbol : asset.address)
  }, [])

  const handleToAddressChange = useCallback(asset => {
    setToAddress(asset.isNative ? asset.symbol : asset.address)
  }, [])

  return (
    <div className='flex w-full flex-col items-center gap-6 lg:flex-row lg:items-start 2xl:gap-10'>
      {uniswapEnabled ? (
        <UniswapIFrame />
      ) : (
        <Swap
          fromAsset={fromAsset}
          toAsset={toAsset}
          setFromAsset={handleFromAddressChange}
          setToAsset={handleToAddressChange}
          isWrap={isWrap}
          isUnwrap={isUnwrap}
          onWrap={onWrap}
          onUnwrap={onUnwrap}
          wrapPending={wrapPending || unwrapPending}
          setSwapType={setSwapType}
          swapType={swapType}
        />
      )}
    </div>
  )
}
