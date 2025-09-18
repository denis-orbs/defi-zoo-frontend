'use client'

import React from 'react'

import { PrimaryButton } from '@/components/buttons/Button'
import { formatAmount } from '@/lib/utils'
import { useClaimRewardMerkl, useGetAllRewardsMerkl } from '@/state/rewards/hooks'

export default function ClaimAllMerklReward() {
  const { data: merklRewards } = useGetAllRewardsMerkl()
  const { mutate: claimAllMerklRewards, isPending } = useClaimRewardMerkl()

  const hasClaimableRewards = merklRewards?.userRewards && merklRewards.userRewards.length > 0
  const totalUsdValue = merklRewards?.totalUsd || 0

  return (
    <div className='flex items-center'>
      {hasClaimableRewards && (
        <PrimaryButton
          onClick={() => claimAllMerklRewards({ userRewards: merklRewards?.chainRewards })}
          disabled={!hasClaimableRewards || isPending || totalUsdValue === 0}
          isLoading={isPending}
        >
          {isPending ? 'Claiming...' : `Claim All ($${formatAmount(totalUsdValue)})`}
        </PrimaryButton>
      )}
    </div>
  )
}
