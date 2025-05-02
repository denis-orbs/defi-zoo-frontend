import React, { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'

import { useClaimBribes, useClaimFees } from '@/state/rewards'
import { PoolWithRewards } from '@/state/rewards/types'
import { VeNFT } from '@/state/veNFT'

interface ClaimDropdownProps {
  pool: PoolWithRewards
  veNft: VeNFT
  isOpen: boolean
  setIsOpen: (isOpen: boolean) => void
  toggleButtonRef: React.RefObject<HTMLButtonElement>
}

export default function ClaimDropdown({ pool, veNft, isOpen, setIsOpen, toggleButtonRef }: ClaimDropdownProps) {
  const { t } = useTranslation()
  const { mutateAsync: claimBribes, isPending: isBribesPending } = useClaimBribes()
  const { mutateAsync: claimFees, isPending: isFeesPending } = useClaimFees()
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        !toggleButtonRef.current?.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen, setIsOpen, toggleButtonRef])

  if (!isOpen) return null

  // Only show dropdown for pool rewards (non-rebase rewards)
  const isRebaseReward = !pool.address
  if (isRebaseReward) return null

  const incentiveRewards = pool.rewards.filter(reward => !reward.isFee)
  const feeRewards = pool.rewards.filter(reward => reward.isFee)

  if (incentiveRewards.length === 0 && feeRewards.length === 0) return null

  const handleClaimBribes = async (token = null) => {
    setIsOpen(false)
    const bribeTokens = token ? [token] : incentiveRewards.map(r => r.address)
    await claimBribes({ pool, veNft, bribeTokens })
  }

  const handleClaimFees = async (token = null) => {
    setIsOpen(false)
    const feeTokens = token ? [token] : feeRewards.map(r => r.address)
    await claimFees({ pool, veNft, feeTokens })
  }

  return (
    <div
      ref={dropdownRef}
      className='absolute left-0 right-0 top-full z-[9999] mt-1 w-48 rounded-md border border-neutral-600 bg-neutral-800 shadow-lg lg:left-auto lg:right-0'
    >
      <div className='py-1'>
        {/* Incentives Section */}
        {incentiveRewards.length > 0 && (
          <>
            <button
              type='button'
              className='block w-full px-4 py-2 text-sm text-white hover:bg-neutral-700'
              onClick={() => handleClaimBribes()}
              disabled={isBribesPending}
            >
              {t('Claim all incentives')}
            </button>
            {incentiveRewards.length > 1 &&
              incentiveRewards.map(reward => (
                <button
                  type='button'
                  key={reward.address}
                  className='block w-full px-4 py-2 text-sm text-white hover:bg-neutral-700'
                  onClick={() => handleClaimBribes(reward.address)}
                  disabled={isBribesPending}
                >
                  {t('Claim')} {reward.symbol} {t('incentives')}
                </button>
              ))}
          </>
        )}

        {/* Fees Section */}
        {feeRewards.length > 0 && (
          <>
            {incentiveRewards.length > 0 && <div className='my-1 border-t border-neutral-600' />}
            <button
              type='button'
              className='block w-full px-4 py-2 text-sm text-white hover:bg-neutral-700'
              onClick={() => handleClaimFees()}
              disabled={isFeesPending}
            >
              {t('Claim all fees')}
            </button>
            {feeRewards.length > 1 &&
              feeRewards.map(reward => (
                <button
                  type='button'
                  key={reward.address}
                  className='block w-full px-4 py-2 text-sm text-white hover:bg-neutral-700'
                  onClick={() => handleClaimFees(reward.address)}
                  disabled={isFeesPending}
                >
                  {t('Claim')} {reward.symbol} {t('fees')}
                </button>
              ))}
          </>
        )}
      </div>
    </div>
  )
}
