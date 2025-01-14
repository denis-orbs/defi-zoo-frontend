'use client'

/* eslint-disable simple-import-sort/imports */
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useState } from 'react'
import { SWAP_TYPES } from '@/constant'
import { useAssets } from '@/context/assetsContext'
import { useWrap } from '@/hooks/useSwap'
import { useChainId } from 'wagmi'
import { CONTRACTS } from '@/config'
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
  const assets = useAssets()
  const { onWrap, onUnwrap, pending: wrapPending } = useWrap()

  // TODO: Instead of using ETH hardocded please use the dynamic native currency
  useEffect(() => {
    setFromAddress('ETH')
    setToAddress(CONTRACTS.protocolToken[chainId])
    push(`/swap?swapType=${swapType}`)
  }, [chainId, push, swapType])

  useEffect(() => {
    if (!assets || !assets.length) return
    const inputCurrency = searchParams.get('inputCurrency')
    const outputCurrency = searchParams.get('outputCurrency')
    const from = inputCurrency
      ? assets.find(asset => asset.address.toLowerCase() === inputCurrency.toLowerCase())
      : null
    const to = outputCurrency
      ? assets.find(asset => asset.address.toLowerCase() === outputCurrency.toLowerCase())
      : null
    if (from && to) {
      setFromAsset(from)
      setToAsset(to)
      if (!fromAddress) setFromAddress(from.address)
      if (!toAddress) setToAddress(to.address)
    } else if (!from && to) {
      setFromAddress('ETH')
    } else if (from && from.address !== 'ETH' && !to) {
      setToAddress('ETH')
    } else {
      setFromAddress('ETH')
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
      fromAsset.address === 'ETH' &&
      toAsset.address.toLowerCase() === CONTRACTS.wrappedNative[fromAsset.chainId].toLowerCase()
    ) {
      return true
    }
    return false
  }, [fromAsset, toAsset])

  const isUnwrap = useMemo(() => {
    if (
      fromAsset &&
      toAsset &&
      toAsset.address === 'ETH' &&
      fromAsset.address.toLowerCase() === CONTRACTS.wrappedNative[fromAsset.chainId].toLowerCase()
    ) {
      return true
    }
    return false
  }, [fromAsset, toAsset])

  console.log('swap', {
    fromAsset,
    toAsset,
    setFromAddress,
    setToAddress,
    isWrap,
    isUnwrap,
    onWrap,
    onUnwrap,
    wrapPending,
  })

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
