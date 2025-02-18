'use client'

/* eslint-disable simple-import-sort/imports */
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { SWAP_TYPES } from '@/constant'
import { useWrapNativeToken, useUnwrapNativeToken, useUserBalances } from '@/state/assets'
import { useChainId } from 'wagmi'
import { CONTRACTS } from '@/config'
import { NATIVE_CURRENCY } from '@/config/tokens'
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

  // // Move all browser API usage into useEffect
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
      setFromAddress(NATIVE_CURRENCY[chainId].symbol)
      setToAddress(CONTRACTS.protocolToken[chainId])
      push(`/swap?swapType=${swapType}`)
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
      setFromAddress(NATIVE_CURRENCY[chainId].symbol)
      setToAddress(CONTRACTS.protocolToken[chainId])
      return
    }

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

    // If both tokens are the same (could happen with non-native tokens too)
    if (from && to && from.address.toLowerCase() === to.address.toLowerCase()) {
      setFromAddress(from.address)
      setToAddress(CONTRACTS.protocolToken[chainId])
      return
    }

    if (from && to) {
      setFromAsset(from)
      setToAsset(to)
      if (!fromAddress) setFromAddress(from.address)
      if (!toAddress) setToAddress(to.address)
    } else if (!from && to) {
      setFromAddress(NATIVE_CURRENCY[chainId].symbol)
    } else if (from && !to) {
      setToAddress(NATIVE_CURRENCY[chainId].symbol)
    } else {
      setFromAddress(NATIVE_CURRENCY[chainId].symbol)
      setToAddress(CONTRACTS.protocolToken[chainId])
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
      fromAsset.address.toLowerCase() === CONTRACTS.wrappedNative[fromAsset.chainId].toLowerCase()
    ) {
      return true
    }
    return false
  }, [fromAsset, toAsset, chainId])

  return (
    <div className='flex w-full flex-col items-center gap-6 lg:flex-row lg:items-start 2xl:gap-10'>
      {/* TODO: Add swap fusion & classic */}
      {/* <SwapBest
        fromAsset={fromAsset}
        toAsset={toAsset}
        setFromAddress={setFromAddress}
        setToAddress={setToAddress}
        isWrap={isWrap}
        isUnwrap={isUnwrap}
        onWrap={onWrap}
        onUnwrap={onUnwrap}
        wrapPending={wrapPending}
        setSwapType={setSwapType}
        swapType={swapType}
      /> */}
      <Swap
        fromAsset={fromAsset}
        toAsset={toAsset}
        setFromAddress={setFromAddress}
        setToAddress={setToAddress}
        isWrap={isWrap}
        isUnwrap={isUnwrap}
        onWrap={onWrap}
        onUnwrap={onUnwrap}
        wrapPending={wrapPending || unwrapPending}
        setSwapType={setSwapType}
        swapType={swapType}
      />
    </div>
  )
}
