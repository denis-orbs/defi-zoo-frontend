/**
 * @i18n
 * Your voting power will be {{amount}} {{symbol}}
 * Unlocking at {{date}}
 * Merge into existing {{symbol}}
 * Select {{symbol}}
 * Merging will set the unlock time to: {{date}}
 * Processing...
 * Swap {{inputSymbol}} for {{outputSymbol}}
 * Redeeming into {{token}} will create you a new locked veNFT. It is possible to merge it into single veNFT on the Lock page after redemption.
 */

'use client'

import BigNumber from 'bignumber.js'
import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { formatUnits } from 'viem'
import { useAccount, useChainId } from 'wagmi'

import { PrimaryButton } from '@/components/buttons/Button'
import ConnectButton from '@/components/buttons/ConnectButton'
import VeNFTDropdown from '@/components/dropdown/VeNFTDropdown'
import TokenInput from '@/components/input/TokenInput'
import Tabs from '@/components/tabs'
import Toggle from '@/components/toggle'
import CustomTooltip from '@/components/tooltip'
import { useProject } from '@/context/ProjectProvider'
import { formatAmount } from '@/lib/utils'
import { DEFAULT_FLASH_SLIPPAGE_PERCENT, FlashSettings } from '@/modules/FlashSettingsModal'
import { useAssetsByAddresses, useProtocolTokens } from '@/state/assets'
import { useFlashRedeem, useFlashRedeemerEstimation, useIsFlashRedeemerEnabled } from '@/state/options/flash/hooks'
import {
  useExercise,
  useExerciseBribeVoteEscrowToken,
  useExerciseBribeVoteEscrowTokenAndMerge,
  useExerciseOptionToVeNFT,
  useExerciseOptionToVeNFTAndMerge,
  useOptionsData,
  useOptionsSwapState,
} from '@/state/options/hooks'
import useUserVeNFTs from '@/state/veNFT/hooks'
import { ArrowDownIcon, InfoIcon } from '@/svgs'

interface OptionsSwapProps {
  initialInputSymbol?: string
  initialOutputSymbol?: string
}

export default function OptionsSwap({ initialInputSymbol, initialOutputSymbol }: OptionsSwapProps = {}) {
  const { t } = useTranslation()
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
  const [useFlashRedeemer, setUseFlashRedeemer] = useState(true)
  const [flashSlippage, setFlashSlippage] = useState(DEFAULT_FLASH_SLIPPAGE_PERCENT)

  // Reset selections when chainId changes
  useEffect(() => {
    setSelectedInputSymbol(null)
    setSelectedOutputSymbol(null)
    setInputAmount('')
    setPayAmount('')
    setMergeIntoExisting(false)
    setSelectedVeNFT(null)
    setUseFlashRedeemer(true)
    setFlashSlippage(DEFAULT_FLASH_SLIPPAGE_PERCENT)
  }, [chainId])

  const { currentTokens, handleInputChange, handleOutputChange } = useOptionsSwapState()
  const flashEnabled = useIsFlashRedeemerEnabled()
  const { data: flashEstimation, isFetching: isFetchingFlashEstimation } = useFlashRedeemerEstimation(
    useFlashRedeemer && flashEnabled && selectedInputSymbol === optionsToken?.symbol ? inputAmount : '',
    selectedPaymentToken?.decimals,
  )
  const { mutateAsync: flashRedeem, isPending: isFlashRedeeming } = useFlashRedeem()

  // Simplified useEffect that just handles initial state
  useEffect(() => {
    const input = initialInputSymbol || currentTokens.input
    const output = initialOutputSymbol || currentTokens.output

    if (input) setSelectedInputSymbol(input)
    if (output) setSelectedOutputSymbol(output)
  }, [currentTokens, initialInputSymbol, initialOutputSymbol])

  useEffect(() => {
    if (!flashEnabled) {
      setUseFlashRedeemer(false)
    }
  }, [flashEnabled])

  const netFlashUnderlying = useMemo(() => {
    if (!flashEstimation) return null
    try {
      return flashEstimation.underlyingReceived.minus(flashEstimation.flashLoanFee || 0)
    } catch (error) {
      console.error('Failed to compute net flash underlying:', error)
      return null
    }
  }, [flashEstimation])

  // Calculate minimum output with slippage protection
  const minFlashOutput = useMemo(() => {
    if (!netFlashUnderlying) return null
    const slippageMultiplier = 1 - flashSlippage / 100
    return netFlashUnderlying.times(slippageMultiplier)
  }, [netFlashUnderlying, flashSlippage])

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

  // Simplified handlers that just manage local state
  const handleInputTokenChange = token => {
    const newInputSymbol = token?.symbol
    const newTokens = handleInputChange(newInputSymbol)
    if (newTokens) {
      setSelectedInputSymbol(newTokens.input)
      setSelectedOutputSymbol(newTokens.output)
    }
  }

  const handleOutputTokenChange = token => {
    const newOutputSymbol = token?.symbol
    const newTokens = handleOutputChange(newOutputSymbol)
    if (newTokens) {
      setSelectedInputSymbol(newTokens.input)
      setSelectedOutputSymbol(newTokens.output)
    }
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
      const optionsBalance = new BigNumber(optionsToken?.balance || '0')
      const redeemBN = new BigNumber(inputAmount)

      // Check if user has enough option tokens
      if (redeemBN.gt(optionsBalance)) {
        return true
      }

      // Flash mode: check if flash estimation is valid
      if (useFlashRedeemer && flashEnabled) {
        if (!minFlashOutput || !minFlashOutput.gt(0)) {
          return true
        }
      } else {
        // Legacy mode: check if user has enough payment tokens
        const payBN = new BigNumber(payAmount || '0')
        const paymentBalance = new BigNumber(selectedPaymentToken?.balance || '0')
        if (payBN.gt(paymentBalance)) {
          return true
        }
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
    useFlashRedeemer,
    flashEnabled,
    minFlashOutput,
  ])

  const handleSwap = async () => {
    if (!inputAmount) {
      return
    }

    try {
      switch (selectedInputSymbol) {
        case optionsToken?.symbol:
          if (selectedOutputSymbol === protocolToken?.symbol) {
            if (useFlashRedeemer && flashEnabled) {
              await flashRedeem({
                optionAmount: inputAmount,
                minUnderlyingOut: minFlashOutput && minFlashOutput.gt(0) ? minFlashOutput.toFixed() : undefined,
                optionTokenDecimals: optionsToken?.decimals,
                underlyingTokenDecimals: protocolToken?.decimals,
                underlyingAmount: flashEstimation?.underlyingReceived?.toString(),
              })
            } else {
              await exerciseOptions({
                principalToken: selectedPaymentToken,
                amount: payAmount,
                optionAmount: inputAmount,
              })
            }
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

  // Only show payment token if options token is selected and output is protocol token AND flash is disabled
  const showPaymentToken =
    selectedInputSymbol === optionsToken?.symbol &&
    selectedOutputSymbol === protocolToken?.symbol &&
    (!flashEnabled || !useFlashRedeemer)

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

  const filteredVeNFTs = useMemo(
    () =>
      veNFTs?.filter(veNFT => !veNFT.voting_amount.isZero()).sort((a, b) => b.amount?.minus(a.amount).toNumber()) ?? [],
    [veNFTs],
  )

  return (
    <div className='flex w-full flex-col space-y-4'>
      <div className='rounded-xl bg-neutral-900 p-4'>
        <div className='flex flex-col gap-2'>
          {/* Input Token */}
          <div className='flex flex-col gap-2'>
            <div className='flex items-center justify-between'>
              {/* Flash Toggle */}
              {flashEnabled &&
                selectedInputSymbol === optionsToken?.symbol &&
                selectedOutputSymbol === protocolToken?.symbol && (
                  <div className='rounded-lg border border-neutral-700 px-3 py-1.5'>
                    <div className='flex items-center gap-3'>
                      <span className='text-xs font-bold text-yellow-400'>⚡ Flash</span>
                      <InfoIcon className='h-3.5 w-3.5 stroke-neutral-400' data-tooltip-id='flash-redemption-tooltip' />
                      {/* Flash Redemption Tooltip */}
                      <CustomTooltip
                        id='flash-redemption-tooltip'
                        place='bottom'
                        className='z-50 max-w-[280px] !bg-neutral-700 shadow-xl after:!bg-neutral-700'
                      >
                        <p className='text-xs'>
                          Flash redemption uses a flash loan to acquire payment tokens, exercise options, and swap
                          underlying tokens in a single transaction. This eliminates the need to hold payment tokens
                          upfront.
                        </p>
                      </CustomTooltip>
                      <button
                        onClick={() => setUseFlashRedeemer(prev => !prev)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-200 ${
                          useFlashRedeemer
                            ? 'bg-primary-600 hover:bg-primary-700'
                            : 'bg-neutral-700 hover:bg-neutral-600'
                        }`}
                        type='button'
                        role='switch'
                        aria-checked={useFlashRedeemer}
                        aria-label='Toggle Flash Redemption'
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-200 ${
                            useFlashRedeemer ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                      {/* Settings gear icon - only show when Flash is ON */}
                      {useFlashRedeemer && (
                        <FlashSettings
                          slippage={flashSlippage}
                          onSlippageChange={setFlashSlippage}
                          className='!h-6 !w-6 lg:!h-6 lg:!w-6'
                        />
                      )}
                    </div>
                  </div>
                )}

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
                    label: t('Max'),
                    onClickHandler: () => handlePercentageClick(1),
                  },
                ]}
              />
            </div>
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
                    optionsData?.getPaymentAmountToExerciseLp
                      ?.times(new BigNumber(inputAmount || '0'))
                      ?.dp(0)
                      ?.toString() || '0',
                  ),
                  selectedPaymentToken?.decimals || 18,
                )}
                setAmount={() => {}}
                disabled
                disableSelect
                useFormattedAmount
              />
            </>
          )}

          {/* Payment Token Info (when flash is enabled) */}
          {useFlashRedeemer && flashEnabled && flashEstimation && (
            <div className='flex items-center justify-center'>
              <div className='rounded-lg bg-neutral-800 px-3 py-2 text-xs text-neutral-400'>
                Payment: {formatAmount(flashEstimation.paymentAmount.toString(), true, 4)}{' '}
                {selectedPaymentToken?.symbol || 'tokens'}
              </div>
            </div>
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
            amount={
              // Flash mode: show minimum output after slippage
              useFlashRedeemer && flashEnabled && minFlashOutput && selectedOutputSymbol === protocolToken?.symbol
                ? minFlashOutput.toString()
                : // Legacy mode: show 1:1 input amount
                  inputAmount
            }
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
            <p className='color-neutral-200'>{t('Your voting power will be')}</p>
            <p className='font-bold'>
              {t('{{amount}} {{symbol}}', {
                amount: formatAmount(inputAmount || 0, true, 2),
                symbol: currentProject?.veNft?.symbol,
              })}
            </p>
          </div>
          <div className='flex w-full items-center justify-between'>
            <p className='title'>{t('Unlocking at')}</p>
            <p className='value'>{unlockDate.toLocaleDateString()}</p>
          </div>
          <div className='flex w-full'>
            <Toggle
              className='flex w-full items-center justify-between'
              checked={mergeIntoExisting}
              onChange={() => setMergeIntoExisting(!mergeIntoExisting)}
              toggleId='mergeToggle'
              label={t('Merge into existing {{symbol}}', { symbol: currentProject?.veNft?.symbol })}
            />
          </div>
          {mergeIntoExisting && (
            <div className='flex w-full flex-col items-end gap-2'>
              <VeNFTDropdown
                className='w-full'
                maxHeight='max-h-[160px]'
                data={filteredVeNFTs?.map(item => ({
                  ...item,
                  label: `${currentProject.veNft.symbol} #${item.id}`,
                }))}
                selected={selectedVeNFT ? `${currentProject.veNft.symbol} #${selectedVeNFT.id}` : ''}
                setSelected={ele => setSelectedVeNFT(ele)}
                placeHolder={t('Select {{symbol}}', { symbol: currentProject.veNft.symbol })}
                isLocale={false}
              />
              <p className='bg-warn/40 w-full rounded-md p-2 text-sm italic text-white'>
                {t('Merging will set the unlock time to: {{date}}', { date: unlockDate.toLocaleDateString() })}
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
              isExercisingOptionToVeAndMerge ||
              isFlashRedeeming
            }
            onClick={handleSwap}
          >
            {isExercisingOptions ||
            isExercisingBribe ||
            isMerging ||
            isExercisingOptionToVe ||
            isExercisingOptionToVeAndMerge ||
            isFlashRedeeming
              ? t('Processing...')
              : t('Swap {{inputSymbol}} for {{outputSymbol}}', {
                  inputSymbol: selectedInputSymbol,
                  outputSymbol: currentOutputToken?.symbol,
                })}
          </PrimaryButton>
        ) : (
          <ConnectButton className='h-12 w-full text-lg' />
        )}
      </div>

      {/* Flash Loan Fee Info */}
      {selectedInputSymbol === optionsToken?.symbol &&
        selectedOutputSymbol === protocolToken?.symbol &&
        useFlashRedeemer &&
        flashEnabled && (
          <div className='flex flex-col gap-2 rounded-xl bg-neutral-900 p-4 text-sm text-neutral-300'>
            <div className='flex items-center justify-between text-xs text-neutral-500'>
              <span>{t('Flash Loan Fee')}</span>
              <span>
                {isFetchingFlashEstimation
                  ? '...'
                  : flashEstimation
                    ? formatAmount(flashEstimation.flashLoanFee?.toString() || 0, true, 4)
                    : t('Unavailable')}
              </span>
            </div>
          </div>
        )}

      <p className='text-sm italic text-neutral-400'>{t('Discount Note')}</p>

      {selectedInputSymbol === bribeToken?.symbol && !mergeIntoExisting && (
        <div className='w-full'>
          <p className='text-[14px] italic'>
            {t('Redeeming Into Ve Description', {
              token: currentProject?.veNft?.name,
            })}
          </p>
        </div>
      )}
    </div>
  )
}
