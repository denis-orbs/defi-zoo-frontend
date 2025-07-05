'use client'

import { BigNumber } from 'bignumber.js'
import Image from 'next/image'
import React from 'react'
import { useAccount } from 'wagmi'

import { SecondaryButton } from '@/components/buttons/Button'
import ConnectButton from '@/components/buttons/ConnectButton'
import Skeleton from '@/components/skeleton'
import { useProject } from '@/context/ProjectProvider'
import { formatAmount } from '@/lib/utils'
import { useAirdrop, useClaimAirdrop, useHasClaimed } from '@/state/airdrop'

export default function AirdropPage() {
  const { currentProject } = useProject()
  const { address: account } = useAccount()
  const { data: airdropData, isLoading } = useAirdrop()
  const { data: hasClaimed, isLoading: isClaimedLoading } = useHasClaimed()
  const { mutate: claimAirdrop, isPending: isClaimPending } = useClaimAirdrop()

  // Calculate claimable and claimed amounts
  const totalAmount = airdropData?.claimable || 0
  const hasAmount = totalAmount instanceof BigNumber ? totalAmount.gt(0) : totalAmount > 0
  const hasClaimable = !hasClaimed && hasAmount
  const claimableAmount = hasClaimable ? totalAmount : 0
  const claimedAmount = hasClaimed && hasAmount ? totalAmount : 0

  // Handle claim action
  const handleClaim = () => {
    if (airdropData && hasClaimable) {
      claimAirdrop({ airdropData })
    }
  }

  return (
    <div className='relative flex flex-col items-center gap-4'>
      <div className='flex flex-col' style={{ position: 'absolute', zIndex: -1, width: '100%' }}>
        <Image width={1043} height={296} className='w-full' src='/projects/catex/claimCover.png' alt='cover claim' />
      </div>
      <div className='mt-[105px] flex w-full max-w-[650px] flex-col gap-6 rounded-lg border-2 border-neutral-800 bg-neutral-900 p-4 lg:p-8'>
        <div className='flex flex-col gap-4'>
          <h1 className='text-3xl font-bold text-neutral-100 md:text-4xl'>veCATX Airdrop 🪂</h1>
          <p className='max-w-3xl text-sm text-neutral-300 lg:text-base'>
            12% of the initial CATX supply is to be distributed to users of existing ve-like protocols, in the form of
            veCATX.{' '}
            <a
              className='text-primary-500 hover:text-primary-400'
              target='_blank'
              rel='noopener noreferrer'
              href={`${currentProject.socials.docs}/tokenomics/tokens/ecatx-pre-mining-token`}
            >
              Learn More
            </a>
          </p>
        </div>
        {account ? (
          <>
            {isLoading || isClaimedLoading ? (
              <div className='flex flex-col gap-3'>
                <Skeleton className='h-20 w-full' />
                <Skeleton className='h-16 w-full' />
              </div>
            ) : (
              <>
                <div className='flex flex-col items-center justify-between gap-3 rounded-lg border-2 border-neutral-400 p-3 lg:flex-row lg:gap-0'>
                  <div className='flex flex-col text-center lg:text-left'>
                    <span className='text-md font-bold text-neutral-200'>{formatAmount(claimableAmount)} veCATX</span>
                    <span className='text-xs text-neutral-200'>Claimable</span>
                  </div>
                  <div className='flex flex-col text-center lg:text-left'>
                    <span className='text-md font-bold text-neutral-200'>{formatAmount(claimedAmount)} veCATX</span>
                    <span className='text-xs text-neutral-200'>Claimed</span>
                  </div>
                  <SecondaryButton
                    disabled={!hasClaimable || isClaimPending}
                    onClick={handleClaim}
                    className={`flex items-center justify-center gap-2 rounded-lg border-2 px-4 py-3 ${
                      hasClaimable && !isClaimPending
                        ? 'border-primary-700 bg-primary-950 hover:bg-primary-900'
                        : 'cursor-not-allowed border-neutral-600 bg-neutral-800'
                    }`}
                  >
                    <span
                      className={`text-sm font-semibold ${hasClaimable && !isClaimPending ? 'text-secondary-200' : 'text-neutral-400'}`}
                    >
                      {isClaimPending ? 'Claiming...' : hasClaimable ? 'Claim' : 'No Claim'}
                    </span>
                  </SecondaryButton>
                </div>

                {hasClaimable && (
                  <div className='flex flex-col items-center justify-center gap-3 rounded-lg bg-primary-950 p-3'>
                    <div className='flex w-full items-center justify-between'>
                      <span className='text-xs font-medium text-secondary-200'>{formatAmount(claimableAmount)}</span>
                      <span className='text-right text-xs font-medium text-secondary-200 lg:text-left'>
                        veCATX Max Locked for 24 months
                      </span>
                    </div>
                  </div>
                )}
              </>
            )}
          </>
        ) : (
          <div className='flex items-center justify-center'>
            <ConnectButton className='h-12 w-full text-lg' />
          </div>
        )}
      </div>
    </div>
  )
}
