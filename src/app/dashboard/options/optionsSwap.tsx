'use client'

import BigNumber from 'bignumber.js'
import React, { useEffect, useMemo, useState } from 'react'
import { formatUnits } from 'viem'
import { useAccount, useChainId } from 'wagmi'

import { PrimaryButton } from '@/components/buttons/Button'
import ConnectButton from '@/components/buttons/ConnectButton'
import VeTheDropdown from '@/components/dropdown/VeTheDropdown'
import TokenInput from '@/components/input/TokenInput'
import Tabs from '@/components/tabs'
import Toggle from '@/components/toggle'
import { useProject } from '@/context/ProjectProvider'
import { formatAmount } from '@/lib/utils'
import { useAssetsByAddresses, useProtocolTokens } from '@/state/assets'
import {
  useExercise,
  useExerciseBribeVoteEscrowToken,
  useExerciseBribeVoteEscrowTokenAndMerge,
  useExerciseOptionToVeNFT,
  useExerciseOptionToVeNFTAndMerge,
  useOptionsData,
} from '@/state/options/hooks'
import useUserVeNFTs from '@/state/veNFT/hooks'
import { ArrowDownIcon } from '@/svgs'

interface OptionsSwapProps {
  initialInputSymbol?: string
  initialOutputSymbol?: string
  onTokenChange?: (inputSymbol: string, outputSymbol: string) => void
}

export default function OptionsSwap({ initialInputSymbol, initialOutputSymbol, onTokenChange }: OptionsSwapProps = {}) {
  const chainId = useChainId()
  const { address: account } = useAccount()
  const { currentProject } = useProject()
  const { protocolToken, optionsToken, bribeToken } = useProtocolTokens()
  const { data: optionsData } = useOptionsData()
  const { data: veNFTs } = useUserVeNFTs()
  const { mutateAsync: exerciseOptions, isPending: isExercisingOptions } = useExercise()
  const { mutate: exerciseBribeToken, isPending: isExercisingBribe } = useExerciseBribeVoteEscrowToken()
  const { mutate: exerciseAndMerge, isPending: isMerging } = useExerciseBribeVoteEscrowTokenAndMerge()
  const { mutate: exerciseOptionToVeNFT, isPending: isExercisingOptionToVe } = useExerciseOptionToVeNFT()
  const { mutate: exerciseOptionToVeAndMerge, isPending: isExercisingOptionToVeAndMerge } =
    useExerciseOptionToVeNFTAndMerge()
  const { data: paymentToken } = useAssetsByAddresses({ addresses: [optionsData?.paymentToken] })
  const selectedPaymentToken = paymentToken?.[0]

  const veNftBalance = useMemo(() => {
    const balance = veNFTs?.reduce((acc, item) => {
      const amount = item.voting_amount ? new BigNumber(item.voting_amount) : new BigNumber(0)
      return new BigNumber(acc).plus(amount).toNumber()
    }, 0)
    return balance
  }, [veNFTs])

  // Store only the symbols in state
  const [selectedInputSymbol, setSelectedInputSymbol] = useState(null)
  const [selectedOutputSymbol, setSelectedOutputSymbol] = useState(null)
  const [inputAmount, setInputAmount] = useState('')
  const [payAmount, setPayAmount] = useState('')
  const [mergeIntoExisting, setMergeIntoExisting] = useState(false)
  const [selectedVeNFT, setSelectedVeNFT] = useState(null)

  // Reset selections when chainId changes
  useEffect(() => {
    setSelectedInputSymbol(null)
    setSelectedOutputSymbol(null)
    setInputAmount('')
    setPayAmount('')
    setMergeIntoExisting(false)
    setSelectedVeNFT(null)
  }, [chainId])

  // Update the useEffect to use initialInputSymbol and initialOutputSymbol
  useEffect(() => {
    const input = initialInputSymbol || optionsToken?.symbol
    const output = initialOutputSymbol || currentProject?.veNft?.symbol

    if (input) setSelectedInputSymbol(input)
    if (output) setSelectedOutputSymbol(output)
  }, [optionsToken?.symbol, currentProject?.veNft?.symbol, initialInputSymbol, initialOutputSymbol])

  // Get current tokens based on selected symbols
  const currentInputToken = useMemo(() => {
    switch (selectedInputSymbol) {
      case optionsToken?.symbol:
        return optionsToken
      case bribeToken?.symbol:
        return bribeToken
      default:
        return null
    }
  }, [selectedInputSymbol, optionsToken, bribeToken])

  const currentOutputToken = useMemo(() => {
    switch (selectedOutputSymbol) {
      case protocolToken?.symbol:
        return protocolToken
      case currentProject?.veNft?.symbol:
        return {
          ...currentProject?.veNft,
          formattedBalance: veNftBalance,
        }
      default:
        return null
    }
  }, [selectedOutputSymbol, protocolToken, currentProject?.veNft, veNftBalance])

  // Update handlers for symbol instead of full token
  const handleInputTokenChange = token => {
    const newInputSymbol = token?.symbol
    setSelectedInputSymbol(newInputSymbol)

    // If oToken is selected, only allow protocol token or veNFT as output
    if (newInputSymbol === optionsToken?.symbol) {
      if (selectedOutputSymbol !== protocolToken?.symbol && selectedOutputSymbol !== currentProject?.veNft?.symbol) {
        setSelectedOutputSymbol(currentProject?.veNft?.symbol)
      }
    } else if (newInputSymbol === bribeToken?.symbol) {
      // If bToken is selected, only allow veNFT as output
      setSelectedOutputSymbol(currentProject?.veNft?.symbol)
    }

    onTokenChange?.(newInputSymbol, selectedOutputSymbol)
  }

  const handleOutputTokenChange = token => {
    const newOutputSymbol = token?.symbol
    setSelectedOutputSymbol(newOutputSymbol)
    onTokenChange?.(selectedInputSymbol, newOutputSymbol)
  }

  // For bribe token
  const unlockDate = useMemo(() => {
    const date = new Date()
    date.setFullYear(date.getFullYear() + 2)
    return date
  }, [])

  const handlePercentageClick = percentage => {
    const balance = currentInputToken?.formattedBalance || '0'
    const amount = new BigNumber(balance).times(percentage)
    setInputAmount(amount.toString())
  }

  // Calculate payment amount for options token
  useEffect(() => {
    if (selectedInputSymbol !== optionsToken?.symbol) return
    if (!optionsData?.discountPrice || !inputAmount) {
      setPayAmount('')
      return
    }
    const amount = new BigNumber(inputAmount)
    const principal = optionsData.discountPrice.times(amount).div(10 ** (selectedPaymentToken?.decimals || 18)) // Adjust for payment token decimals
    setPayAmount(principal.toString())
  }, [
    inputAmount,
    optionsData?.discountPrice,
    selectedInputSymbol,
    optionsToken?.symbol,
    selectedPaymentToken?.decimals,
  ])

  const isDisabled = useMemo(() => {
    if (!account || !inputAmount || inputAmount === '0') {
      return true
    }
    if (selectedInputSymbol === bribeToken?.symbol && mergeIntoExisting && !selectedVeNFT) {
      return true
    }
    if (
      selectedInputSymbol === optionsToken?.symbol &&
      selectedOutputSymbol === currentProject?.veNft?.symbol &&
      mergeIntoExisting &&
      !selectedVeNFT
    ) {
      return true
    }

    if (selectedInputSymbol === optionsToken?.symbol && selectedOutputSymbol === protocolToken?.symbol) {
      const payBN = new BigNumber(payAmount || '0')
      const paymentBalance = new BigNumber(selectedPaymentToken?.balance || '0')
      const optionsBalance = new BigNumber(optionsToken?.balance || '0')
      const redeemBN = new BigNumber(inputAmount)

      if (redeemBN.gt(optionsBalance)) {
        return true
      }
      if (payBN.gt(paymentBalance)) {
        return true
      }
    }

    return false
  }, [
    account,
    inputAmount,
    selectedInputSymbol,
    selectedOutputSymbol,
    mergeIntoExisting,
    selectedVeNFT,
    payAmount,
    selectedPaymentToken,
    optionsToken,
    bribeToken?.symbol,
    protocolToken?.symbol,
    currentProject?.veNft?.symbol,
  ])

  const handleSwap = async () => {
    if (!inputAmount) {
      return
    }

    try {
      switch (selectedInputSymbol) {
        case optionsToken?.symbol:
          if (selectedOutputSymbol === protocolToken?.symbol) {
            await exerciseOptions({
              principalToken: selectedPaymentToken,
              amount: payAmount,
              optionAmount: inputAmount,
            })
          } else if (selectedOutputSymbol === currentProject?.veNft?.symbol) {
            if (mergeIntoExisting && selectedVeNFT) {
              exerciseOptionToVeAndMerge({
                optionAmount: inputAmount,
                targetId: selectedVeNFT.id,
              })
            } else {
              exerciseOptionToVeNFT({
                optionAmount: inputAmount,
              })
            }
          }
          break
        case bribeToken?.symbol:
          if (mergeIntoExisting && selectedVeNFT) {
            exerciseAndMerge({
              bribeAmount: inputAmount,
              targetId: selectedVeNFT.id,
            })
          } else {
            exerciseBribeToken({
              bribeAmount: inputAmount,
            })
          }
          break
        default:
          break
      }
    } catch (error) {
      console.error('Swap error:', error)
    }
  }

  // Only show payment token if options token is selected and output is protocol token
  const showPaymentToken =
    selectedInputSymbol === optionsToken?.symbol && selectedOutputSymbol === protocolToken?.symbol

  // Show merge options for both bribe and options token when output is veNFT
  const showMergeOptions = useMemo(() => {
    if (!inputAmount) return false
    return (
      selectedInputSymbol === bribeToken?.symbol ||
      (selectedInputSymbol === optionsToken?.symbol && selectedOutputSymbol === currentProject?.veNft?.symbol)
    )
  }, [
    selectedInputSymbol,
    selectedOutputSymbol,
    inputAmount,
    bribeToken?.symbol,
    optionsToken?.symbol,
    currentProject?.veNft?.symbol,
  ])

  return (
    <div className='flex w-full flex-col space-y-4'>
      <div className='rounded-xl bg-neutral-900 p-4'>
        <div className='flex flex-col gap-2'>
          {/* Input Token */}
          <div className='flex flex-col gap-2'>
            <Tabs
              className='flex justify-end'
              itemClassName='text-xs px-2 py-1'
              data={[
                {
                  label: '10%',
                  onClickHandler: () => handlePercentageClick(0.1),
                },
                {
                  label: '25%',
                  onClickHandler: () => handlePercentageClick(0.25),
                },
                {
                  label: '50%',
                  onClickHandler: () => handlePercentageClick(0.5),
                },
                {
                  label: 'Max',
                  onClickHandler: () => handlePercentageClick(1),
                },
              ]}
            />
            <TokenInput
              asset={currentInputToken}
              setAsset={handleInputTokenChange}
              amount={inputAmount}
              setAmount={setInputAmount}
              useFormattedAmount
              autoFocus
              assetsToShow={[optionsToken, bribeToken].filter(Boolean)}
            />
          </div>

          {/* Payment Token (when options -> protocol) */}
          {showPaymentToken && (
            <>
              <div className='-my-1 flex justify-center'>
                <div className='z-10 flex h-10 w-10 items-center justify-center rounded-full border border-neutral-700 bg-neutral-800'>
                  <span className='text-lg font-bold text-neutral-300'>+</span>
                </div>
              </div>
              <TokenInput
                asset={selectedPaymentToken}
                setAsset={() => {}}
                amount={formatUnits(
                  BigInt(
                    new BigNumber(payAmount || '0')
                      .times(10 ** (selectedPaymentToken?.decimals || 0))
                      .integerValue()
                      .toString(),
                  ),
                  selectedPaymentToken?.decimals || 0,
                )}
                setAmount={() => {}}
                disabled
                disableSelect
                useFormattedAmount
              />
            </>
          )}

          {/* Arrow Down */}
          <div className='-my-1 flex justify-center'>
            <div className='z-10 flex h-10 w-10 items-center justify-center rounded-full border border-neutral-700 bg-neutral-800 transition-colors hover:bg-neutral-700'>
              <ArrowDownIcon className='h-5 w-5 stroke-neutral-300' />
            </div>
          </div>

          {/* Output Token */}
          <TokenInput
            asset={currentOutputToken}
            setAsset={currentInputToken?.symbol === optionsToken?.symbol ? handleOutputTokenChange : () => {}}
            amount={inputAmount}
            setAmount={() => {}}
            disabled
            disableSelect={currentInputToken?.symbol !== optionsToken?.symbol}
            useFormattedAmount
            showUsdValue={
              currentInputToken?.symbol === optionsToken?.symbol && selectedOutputSymbol === protocolToken?.symbol
            }
            assetsToShow={
              currentInputToken?.symbol === optionsToken?.symbol
                ? [protocolToken, currentProject?.veNft].filter(Boolean)
                : undefined
            }
          />
        </div>
      </div>

      {/* Merge Options */}
      {showMergeOptions && (
        <div className='space-y-2 rounded-xl bg-neutral-900 p-4'>
          <div className='flex w-full items-center justify-between text-sm'>
            <p className='color-neutral-200'>Your voting power will be</p>
            <p className='font-bold'>
              {formatAmount(inputAmount || 0, true, 2)} {currentProject?.veNft?.symbol}
            </p>
          </div>
          <div className='flex w-full items-center justify-between'>
            <p className='title'>Unlocking at</p>
            <p className='value'>{unlockDate.toLocaleDateString()}</p>
          </div>
          <div className='flex w-full'>
            <Toggle
              className='flex w-full items-center justify-between'
              checked={mergeIntoExisting}
              onChange={() => setMergeIntoExisting(!mergeIntoExisting)}
              toggleId='mergeToggle'
              label='Merge into existing veNFT'
            />
          </div>
          {mergeIntoExisting && (
            <div className='flex w-full flex-col items-end gap-2'>
              <VeTheDropdown
                className='w-full'
                data={veNFTs?.map(item => ({
                  ...item,
                  label: `${currentProject.veNft.symbol} #${item.id}`,
                }))}
                selected={selectedVeNFT ? `${currentProject.veNft.symbol} #${selectedVeNFT.id}` : ''}
                setSelected={ele => setSelectedVeNFT(ele)}
                placeHolder={`Select ${currentProject.veNft.symbol}`}
                isLocale={false}
              />
              <p className='bg-warn/40 w-full rounded-md p-2 text-sm italic text-white'>
                Merging will set the unlock time to: {unlockDate.toLocaleDateString()}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Action Button */}
      <div className='w-full'>
        {account ? (
          <PrimaryButton
            className='h-12 w-full text-lg'
            disabled={
              isDisabled ||
              isExercisingOptions ||
              isExercisingBribe ||
              isMerging ||
              isExercisingOptionToVe ||
              isExercisingOptionToVeAndMerge
            }
            onClick={handleSwap}
          >
            {isExercisingOptions ||
            isExercisingBribe ||
            isMerging ||
            isExercisingOptionToVe ||
            isExercisingOptionToVeAndMerge
              ? 'Processing...'
              : `Swap ${selectedInputSymbol} for ${currentOutputToken?.symbol}`}
          </PrimaryButton>
        ) : (
          <ConnectButton className='h-12 w-full text-lg' />
        )}
      </div>

      {/* Info Messages */}
      {selectedInputSymbol === optionsToken?.symbol && selectedOutputSymbol === protocolToken?.symbol && (
        <>
          <div className='flex w-full items-center justify-between rounded-xl bg-neutral-900 p-4 text-sm'>
            <span className='text-neutral-400'>Discount</span>
            <span>{optionsData ? (100 - optionsData.discount.toNumber()).toString() : '0'}%</span>
          </div>
          <p className='text-sm italic text-neutral-400'>
            Note: Discount rates are dynamic and market-responsive. They are subject to change.
          </p>
        </>
      )}

      {selectedInputSymbol === bribeToken?.symbol && !mergeIntoExisting && (
        <div className='w-full'>
          <p className='text-[14px] italic'>
            Redeeming into {currentProject?.veNft?.name} will create you a new locked veNFT. It is possible to merge it
            into single veNFT on the Lock page after redemption.
          </p>
        </div>
      )}
    </div>
  )
}
