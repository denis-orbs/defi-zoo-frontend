'use client'

import Image from 'next/image'
import { useEffect, useState } from 'react'

import { EmphasisButton, PrimaryButton } from '@/components/buttons/Button'
import Input from '@/components/input'
import { formatAmount } from '@/lib/utils'
import { useClaimTokens, useCommit, useCommitTokens, useWithdrawCommitment } from '@/state/crowdsale/hooks'
import { Crowdsale } from '@/state/crowdsale/types'

interface IdoActionsComponentProps {
  crowdsale: Crowdsale
}

export function IdoActionsComponent({ crowdsale }: IdoActionsComponentProps) {
  const [commitAmount, setCommitAmount] = useState('')
  const [remainingAllocation, setRemainingAllocation] = useState<string | null>(null)
  const { mutate: commitEth, isPending: isCommittingEth } = useCommit()
  const { mutate: commitToken, isPending: isCommittingToken } = useCommitTokens()
  const { mutate: claim, isPending: isClaiming } = useClaimTokens()
  const { mutate: withdraw, isPending: isWithdrawing } = useWithdrawCommitment()

  const isCommitting = isCommittingEth || isCommittingToken

  // Get token symbols for display
  const paymentSymbol = crowdsale?.paymentToken?.symbol
  const offeringSymbol = crowdsale?.offeringToken?.symbol || 'Token'

  // Get token decimals
  const paymentDecimals = crowdsale?.paymentToken?.decimals || 18

  // Get user's payment token balance directly from the token object
  const userPaymentBalance = crowdsale?.paymentToken?.formattedBalance || '0'

  // Get allocation information
  useEffect(() => {
    if (crowdsale?.usePointList && crowdsale?.account?.allocationRemaining) {
      setRemainingAllocation(crowdsale?.account?.allocationRemaining)
    } else {
      setRemainingAllocation(null)
    }
  }, [crowdsale])

  // Calculate estimated tokens based on commit amount and rate
  const estimatedTokens = commitAmount ? (parseFloat(commitAmount) * (1 / parseFloat(crowdsale?.rate))).toString() : '0'

  const handleCommit = () => {
    if (!commitAmount || parseFloat(commitAmount) <= 0) return

    // Enforce allocation limit
    if (remainingAllocation !== null && parseFloat(commitAmount) > parseFloat(remainingAllocation)) {
      // Limit the commit amount to remaining allocation
      setCommitAmount(remainingAllocation)
      return
    }

    // Check if payment currency is ETH (native token) or an ERC20 token
    const isNativeToken = crowdsale?.paymentToken?.isNative

    if (isNativeToken) {
      commitEth({
        crowdsale,
        amount: commitAmount,
      })
    } else {
      commitToken({
        crowdsale,
        amount: commitAmount,
        decimals: paymentDecimals,
      })
    }
  }

  // Check if user can perform actions
  const hasCommitted = crowdsale?.account?.commitment && parseFloat(crowdsale?.account?.commitment) > 0
  const hasAllocation =
    !crowdsale?.usePointList ||
    (crowdsale?.account?.allocationAmount && parseFloat(crowdsale?.account?.allocationAmount) > 0)

  const canCommit =
    crowdsale?.isOpen &&
    (!crowdsale?.usePointList || (crowdsale?.account?.isWhitelisted ?? false)) &&
    (hasAllocation || hasCommitted) // Allow if they've already committed or have allocation

  const canClaim =
    crowdsale?.finalized &&
    crowdsale?.account?.tokenAmount &&
    parseFloat(crowdsale?.account?.tokenAmount) > 0 &&
    parseFloat(crowdsale?.account?.claimed) < parseFloat(crowdsale?.account?.tokenAmount)

  const canWithdraw =
    crowdsale?.withdrawalsEnabled && crowdsale?.account?.commitment && parseFloat(crowdsale?.account?.commitment) > 0

  // Calculate remaining tokens to claim
  const remainingToClaim = crowdsale?.account
    ? (parseFloat(crowdsale?.account?.tokenAmount) - parseFloat(crowdsale?.account?.claimed)).toString()
    : '0'

  // Get token prices if available
  const paymentTokenPrice = crowdsale?.paymentToken?.price
  const offeringTokenPrice = crowdsale?.offeringToken?.price

  // Calculate USD values if prices are available
  const commitAmountUsd = paymentTokenPrice && commitAmount ? parseFloat(commitAmount) * paymentTokenPrice : null
  const estimatedTokensUsd =
    offeringTokenPrice && estimatedTokens ? parseFloat(estimatedTokens) * offeringTokenPrice : null

  // Calculate if the sale has ended based on time
  const currentTime = Math.floor(Date.now() / 1000)
  const saleEnded = currentTime > (crowdsale?.endTime || 0)
  const saleEndedButNotFinalized = saleEnded && !crowdsale?.finalized

  return (
    <div className='mt-4 sm:mt-6'>
      {!canCommit && !canClaim && !canWithdraw && (
        <div className='rounded-lg bg-neutral-800/50 py-3 text-center text-xs text-neutral-400 sm:text-sm'>
          {saleEndedButNotFinalized
            ? 'Sale has ended but not yet finalized. Please check back soon to claim your tokens.'
            : crowdsale?.finalized
              ? 'This sale has ended. No actions available.'
              : crowdsale?.usePointList && !crowdsale?.account?.isWhitelisted
                ? 'You are not whitelisted for this sale.'
                : !hasAllocation && !hasCommitted
                  ? `Your allocation for this sale is 0 ${paymentSymbol}. You cannot participate.`
                  : 'Sale has not started yet. Check back later.'}
        </div>
      )}

      {canCommit && (
        <div className='mb-3 rounded-lg border border-neutral-800 bg-neutral-900/50 p-3 sm:mb-4 sm:p-4'>
          <div className='mb-3 flex items-center justify-between sm:mb-4'>
            <div className='flex items-center gap-1.5 sm:gap-2'>
              {crowdsale.paymentToken?.logoURI ? (
                <div className='relative h-4 w-4 overflow-hidden rounded-full sm:h-6 sm:w-6'>
                  <Image
                    src={crowdsale.paymentToken.logoURI}
                    alt={paymentSymbol || ''}
                    fill
                    sizes='(max-width: 640px) 16px, 24px'
                    className='object-cover'
                  />
                </div>
              ) : (
                <div className='h-4 w-4 animate-pulse rounded-full bg-neutral-700 sm:h-6 sm:w-6' />
              )}
              <span className='text-[11px] font-medium sm:text-sm'>{paymentSymbol} Balance:</span>
            </div>
            <div className='text-right'>
              {userPaymentBalance ? (
                <>
                  <span className='text-xs font-bold sm:text-base'>{userPaymentBalance}</span>
                  <button
                    type='button'
                    className='ml-1 text-[10px] text-primary-500 hover:text-primary-400 sm:ml-2 sm:text-xs'
                    onClick={() => {
                      // If there's a remaining allocation and it's less than the balance, use that instead
                      if (
                        remainingAllocation !== null &&
                        parseFloat(userPaymentBalance) > parseFloat(remainingAllocation)
                      ) {
                        setCommitAmount(remainingAllocation)
                      } else {
                        setCommitAmount(userPaymentBalance)
                      }
                    }}
                  >
                    MAX
                  </button>
                </>
              ) : (
                <div className='h-4 w-16 animate-pulse rounded bg-neutral-700' />
              )}
            </div>
          </div>

          {crowdsale.usePointList && crowdsale.account?.allocationAmount && (
            <div className='mb-2 rounded-lg bg-primary-900/20 p-2 text-[10px] sm:mb-3 sm:p-3 sm:text-sm'>
              <div className='flex items-center justify-between'>
                <span className='text-neutral-300'>Your total allocation:</span>
                <span className='font-medium text-primary-300'>
                  {formatAmount(crowdsale?.account?.allocationAmount)} {paymentSymbol}
                </span>
              </div>
              <div className='mt-0.5 flex items-center justify-between sm:mt-1'>
                <span className='text-neutral-300'>Remaining allocation:</span>
                <span className='font-medium text-primary-300'>
                  {formatAmount(crowdsale?.account?.allocationRemaining)} {paymentSymbol}
                </span>
              </div>
              {hasCommitted && (
                <div className='mt-0.5 flex items-center justify-between sm:mt-1'>
                  <span className='text-neutral-300'>Already committed:</span>
                  <span className='font-medium text-primary-300'>
                    {formatAmount(crowdsale?.account?.commitment)} {paymentSymbol}
                  </span>
                </div>
              )}
            </div>
          )}

          <div className='mb-2 sm:mb-3'>
            <div className='mb-1 flex justify-between'>
              <div className='text-[10px] text-neutral-400 sm:text-sm'>Enter amount to commit:</div>
              <div className='text-[10px] text-neutral-400 sm:text-sm'>
                1 {paymentSymbol} = {formatAmount(1 / parseFloat(crowdsale?.rate))} {offeringSymbol}
              </div>
            </div>
            <div className='flex gap-2'>
              <div className='relative flex-1'>
                <Input
                  type='number'
                  placeholder={`Amount in ${paymentSymbol}`}
                  val={commitAmount}
                  onChange={e => setCommitAmount(e.target.value)}
                  className='w-full rounded-md border-neutral-700 bg-neutral-800 pr-16 text-xs sm:text-base'
                />
                <div className='absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-neutral-400 sm:text-sm'>
                  {paymentSymbol}
                </div>
              </div>
              <PrimaryButton
                onClick={handleCommit}
                disabled={
                  isCommitting ||
                  !commitAmount ||
                  parseFloat(commitAmount) <= 0 ||
                  (remainingAllocation !== null && parseFloat(commitAmount) > parseFloat(remainingAllocation))
                }
                className='min-w-[80px] py-1.5 text-xs sm:min-w-[100px] sm:py-2 sm:text-sm'
              >
                {isCommitting ? 'Processing...' : 'Commit'}
              </PrimaryButton>
            </div>
            {remainingAllocation !== null &&
              commitAmount &&
              parseFloat(commitAmount) > parseFloat(remainingAllocation) && (
                <div className='mt-1 text-[9px] text-red-400 sm:text-xs'>
                  Amount exceeds your remaining allocation of {formatAmount(remainingAllocation)} {paymentSymbol}
                </div>
              )}
          </div>

          {commitAmount && parseFloat(commitAmount) > 0 && (
            <div className='rounded-lg bg-neutral-800/50 p-2 sm:p-3'>
              <div className='flex items-center justify-between'>
                <div className='flex items-center gap-1 sm:gap-2'>
                  {crowdsale?.offeringToken?.logoURI && (
                    <div className='relative h-3 w-3 overflow-hidden rounded-full sm:h-5 sm:w-5'>
                      <Image
                        src={crowdsale.offeringToken.logoURI}
                        alt={offeringSymbol || ''}
                        fill
                        sizes='(max-width: 640px) 12px, 20px'
                        className='object-cover'
                      />
                    </div>
                  )}
                  <span className='text-[10px] text-neutral-400 sm:text-sm'>You will receive:</span>
                </div>
                <div className='text-xs font-bold text-primary-500 sm:text-base'>
                  {formatAmount(estimatedTokens)} {offeringSymbol}
                  {estimatedTokensUsd && (
                    <span className='ml-1 text-[9px] text-neutral-400 sm:text-xs'>
                      (≈${estimatedTokensUsd.toFixed(2)})
                    </span>
                  )}
                </div>
              </div>
              {paymentTokenPrice && commitAmountUsd && (
                <div className='mt-1 text-right text-[9px] text-neutral-400 sm:mt-2 sm:text-xs'>
                  You're committing ≈${commitAmountUsd.toFixed(2)} worth of {paymentSymbol}
                </div>
              )}
            </div>
          )}

          {!hasAllocation && !hasCommitted && (
            <div className='mt-2 rounded-lg bg-red-900/20 p-2 text-[10px] text-red-400 sm:mt-3 sm:p-3 sm:text-sm'>
              Your allocation for this sale is 0 {paymentSymbol}. You cannot participate.
            </div>
          )}
        </div>
      )}

      {canClaim && (
        <div className='mb-2 flex flex-col items-start gap-4 rounded-lg border border-neutral-800 bg-neutral-900/50 p-3 sm:mb-3 sm:flex-row sm:p-4'>
          <div className='flex w-full flex-col sm:flex-1'>
            <div className='mb-2 flex items-center gap-1.5 sm:mb-3 sm:gap-2'>
              {crowdsale?.offeringToken?.logoURI ? (
                <div className='relative h-4 w-4 overflow-hidden rounded-full sm:h-6 sm:w-6'>
                  <Image
                    src={crowdsale.offeringToken.logoURI}
                    alt={offeringSymbol || ''}
                    fill
                    sizes='(max-width: 640px) 16px, 24px'
                    className='object-cover'
                  />
                </div>
              ) : (
                <div className='h-4 w-4 animate-pulse rounded-full bg-neutral-700 sm:h-6 sm:w-6' />
              )}
              <div>
                <div className='text-[10px] text-neutral-400 sm:text-sm'>Available to claim:</div>
                {remainingToClaim ? (
                  <div className='text-sm font-bold sm:text-lg'>
                    {formatAmount(remainingToClaim)} {offeringSymbol}
                    {offeringTokenPrice && (
                      <span className='ml-1 text-[9px] text-neutral-400 sm:text-xs'>
                        (≈${(parseFloat(remainingToClaim) * offeringTokenPrice).toFixed(2)})
                      </span>
                    )}
                  </div>
                ) : (
                  <div className='h-5 w-32 animate-pulse rounded bg-neutral-700 sm:h-6' />
                )}
              </div>
            </div>
            <EmphasisButton
              onClick={() => claim({ crowdsale, withBonus: false })}
              disabled={isClaiming}
              className='w-full py-2 text-xs font-bold sm:py-3 sm:text-base'
            >
              {isClaiming ? 'Processing...' : 'Claim'}
            </EmphasisButton>
            <div className='mt-3'>
              <div className='mb-1 text-xs font-semibold'>Your Distribution</div>
              <table className='w-full text-xs text-neutral-300'>
                <tbody>
                  <tr>
                    <td>{offeringSymbol}:</td>
                    <td className='text-right'>{formatAmount((parseFloat(remainingToClaim) / 4).toString())}</td>
                  </tr>
                  <tr>
                    <td>ve{offeringSymbol} (locked for 180 days):</td>
                    <td className='text-right'>{formatAmount((parseFloat(remainingToClaim) / 4).toString())}</td>
                  </tr>
                  <tr>
                    <td>ve{offeringSymbol} (locked for 365 days):</td>
                    <td className='text-right'>{formatAmount((parseFloat(remainingToClaim) / 4).toString())}</td>
                  </tr>
                  <tr>
                    <td>ve{offeringSymbol} (locked for 720 days):</td>
                    <td className='text-right'>{formatAmount((parseFloat(remainingToClaim) / 4).toString())}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          <div className='flex w-full flex-col sm:flex-1'>
            <div className='pointer-events-none invisible hidden items-center sm:mb-3 sm:flex sm:gap-2'>
              {crowdsale?.offeringToken?.logoURI ? (
                <div className='relative h-4 w-4 overflow-hidden rounded-full sm:h-6 sm:w-6'>
                  <Image
                    src={crowdsale.offeringToken.logoURI}
                    alt={offeringSymbol || ''}
                    fill
                    sizes='(max-width: 640px) 16px, 24px'
                    className='object-cover'
                  />
                </div>
              ) : (
                <div className='h-4 w-4 animate-pulse rounded-full bg-neutral-700 sm:h-6 sm:w-6' />
              )}
              <div>
                <div className='text-[10px] text-neutral-400 sm:text-sm'>Available to claim:</div>
                <div className='text-sm font-bold sm:text-lg'>
                  {formatAmount(remainingToClaim)} {offeringSymbol}
                </div>
              </div>
            </div>
            <PrimaryButton
              onClick={() => claim({ crowdsale, withBonus: true })}
              disabled={isClaiming}
              className='w-full py-2 text-xs font-bold sm:py-3 sm:text-base'
            >
              {isClaiming ? 'Processing...' : 'Claim with Bonus'}
            </PrimaryButton>

            <div className='mt-3'>
              <div className='mb-1 text-xs font-semibold'>Your Distribution with 20% Bonus</div>
              <table className='w-full text-xs text-neutral-300'>
                <tbody>
                  <tr>
                    <td>ve{offeringSymbol} (locked for 720 days):</td>
                    <td className='text-right'>{formatAmount((parseFloat(remainingToClaim) * 1.2).toString())}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            {crowdsale?.account?.isWhitelisted && (
              <div className='mt-2 rounded-lg bg-primary-900/20 p-2 text-[10px] text-primary-300 sm:mt-3 sm:p-3 sm:text-sm'>
                <span className='font-bold'>
                  As a whitelisted participant, by selecting ‘Claim with Bonus’ and max-locking, you’ll receive a 15%
                  bonus on your claimable amount. You’ll also receive an additional 10% in veCATX via airdrop after the
                  claim period, along with a commemorative CATEX-01 NFT.
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {canWithdraw && (
        <div className='rounded-lg border border-neutral-800 bg-neutral-900/50 p-3 sm:p-4'>
          <div className='mb-2 flex items-center gap-1.5 sm:mb-3 sm:gap-2'>
            {crowdsale?.paymentToken?.logoURI && (
              <div className='relative h-4 w-4 overflow-hidden rounded-full sm:h-6 sm:w-6'>
                <Image
                  src={crowdsale.paymentToken.logoURI}
                  alt={paymentSymbol || ''}
                  fill
                  sizes='(max-width: 640px) 16px, 24px'
                  className='object-cover'
                />
              </div>
            )}
            <div>
              <div className='text-[10px] text-neutral-400 sm:text-sm'>Available to withdraw:</div>
              <div className='text-sm font-bold sm:text-lg'>
                {formatAmount(crowdsale?.account?.commitment || '0')} {paymentSymbol}
                {paymentTokenPrice && crowdsale?.account?.commitment && (
                  <span className='ml-1 text-[9px] text-neutral-400 sm:text-xs'>
                    (≈${(parseFloat(crowdsale?.account?.commitment) * paymentTokenPrice).toFixed(2)})
                  </span>
                )}
              </div>
            </div>
          </div>

          <PrimaryButton
            onClick={() => withdraw({ crowdsale })}
            disabled={isWithdrawing}
            className='w-full bg-neutral-700 py-2 text-xs font-bold hover:bg-neutral-600 sm:py-3 sm:text-base'
          >
            {isWithdrawing ? 'Processing...' : 'Withdraw Funds'}
          </PrimaryButton>
        </div>
      )}
    </div>
  )
}
