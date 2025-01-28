'use client'

/* eslint-disable simple-import-sort/imports */
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { SWAP_TYPES } from '@/constant'
import { useWrap } from '@/hooks/useSwap'
import { useChainId } from 'wagmi'
import { CONTRACTS } from '@/config'
import { useUserBalances } from '@/state/assets'
import { NATIVE_CURRENCY } from '@/config/tokens'
import SwapFusion from './SwapFusion'

export default function SwapPage() {
  const [fromAsset, setFromAsset] = useState(null)
  const [toAsset, setToAsset] = useState(null)
  const [fromAddress, setFromAddress] = useState(null)
  const [toAddress, setToAddress] = useState(null)
  const searchParams = useSearchParams()
  const [swapType] = useState(searchParams.get('swapType') || SWAP_TYPES.SWAP)
  const chainId = useChainId()
  const { push } = useRouter()
  const { data: assets } = useUserBalances()
  console.log(assets)
  console.log(fromAsset)
  console.log(toAsset)
  const { onWrap, onUnwrap, pending: wrapPending } = useWrap()

  // TODO: Instead of using ETH hardocded please use the dynamic native currency
  useEffect(() => {
    setFromAddress(NATIVE_CURRENCY[chainId].symbol)
    setToAddress(CONTRACTS.protocolToken[chainId])
    push(`/swap?swapType=${swapType}`)
  }, [chainId, push, swapType])

  useEffect(() => {
    console.log('assets', assets)
    if (!assets || !assets.length) return
    console.log('assets', assets)
    const inputCurrency = searchParams.get('inputCurrency')
    const outputCurrency = searchParams.get('outputCurrency')

    const nativeAsset = assets.find(asset => asset.isNative)
    const isInputNative = inputCurrency?.toLowerCase() === NATIVE_CURRENCY[chainId].symbol.toLowerCase()
    const isOutputNative = outputCurrency?.toLowerCase() === NATIVE_CURRENCY[chainId].symbol.toLowerCase()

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

  console.log('fron', fromAsset)
  console.log('to', toAsset)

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
      <SwapFusion
        fromAsset={fromAsset}
        toAsset={toAsset}
        setFromAddress={setFromAddress}
        setToAddress={setToAddress}
        isWrap={isWrap}
        isUnwrap={isUnwrap}
        onWrap={onWrap}
        onUnwrap={onUnwrap}
        wrapPending={wrapPending}
      />
    </div>
  )
}
