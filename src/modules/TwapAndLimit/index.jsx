'use client'

/* eslint-disable simple-import-sort/imports */
import React, { useCallback } from 'react'
import { TWAP } from '@orbs-network/twap-ui-thena'
import BN from 'bignumber.js'
import { useAccount, useEstimateFeesPerGas } from 'wagmi'
import { useConnectModal } from '@rainbow-me/rainbowkit'
import TokenModal from '@/modules/TokenModal'
import { useAssets } from '@/state/assets'

export { Orders } from '@orbs-network/twap-ui-thena'

export function Twap({
  fromAsset,
  toAsset,
  setFromAddress,
  setToAddress,
  outAmount,
  setFromAmount,
  fromAmount,
  limit,
}) {
  const { address: account, connector, chainId } = useAccount()
  const { data: assets } = useAssets()
  const estimate = useEstimateFeesPerGas().data
  const { openConnectModal } = useConnectModal()
  const onSrcTokenSelected = useCallback(
    asset => {
      setFromAddress(asset.address)
    },
    [setFromAddress],
  )

  const onDstTokenSelected = useCallback(
    asset => {
      setToAddress(asset.address)
    },
    [setToAddress],
  )

  const connect = useCallback(() => {
    openConnectModal()
  }, [openConnectModal])

  const maxFeePerGas = estimate?.maxFeePerGas.toString()
  const maxPriorityFeePerGas = estimate?.maxPriorityFeePerGas.toString()

  console.log({ fromAsset, toAsset, setFromAddress, setToAddress, outAmount, setFromAmount, fromAmount, limit })

  return (
    <TWAP
      connect={connect}
      dappTokens={assets}
      connectedChainId={chainId}
      connector={connector}
      account={account}
      TokenSelectModal={TokenModal}
      srcToken={fromAsset?.address}
      dstToken={toAsset?.address}
      onSrcTokenSelected={onSrcTokenSelected}
      onDstTokenSelected={onDstTokenSelected}
      setFromAmount={setFromAmount}
      outAmount={outAmount}
      outAmountLoading={!BN(fromAmount || '0').isZero() && !outAmount}
      limit={limit}
      maxFeePerGas={maxFeePerGas}
      priorityFeePerGas={maxPriorityFeePerGas}
    />
  )
}
