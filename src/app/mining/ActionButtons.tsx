'use client'

import React, { useState } from 'react'

import ManageLiquidityModalV2 from '@/components/addLiquidity/manageLiquidityModal'
import { EmphasisButton } from '@/components/buttons/Button'

import UnstakeModal from './UnstakeModal'

export function AddStakeButton({ pool }) {
  const [isManageOpen, setIsManageOpen] = useState(false)

  return (
    <>
      <EmphasisButton onClick={() => setIsManageOpen(true)} className='w-full lg:w-fit'>
        Manage
      </EmphasisButton>

      {isManageOpen && (
        <ManageLiquidityModalV2 isOpen={isManageOpen} onClose={() => setIsManageOpen(false)} pool={pool} />
      )}
    </>
  )
}

export function UnstakeButton({ pool }) {
  const [isOpen, setIsOpen] = useState(false)

  // Only render if user has staked tokens
  if (!pool.account?.stakedBalance || !pool.account.stakedBalance.gt(0)) {
    return null
  }

  return (
    <>
      <EmphasisButton onClick={() => setIsOpen(true)} className='w-full lg:w-fit'>
        Unstake
      </EmphasisButton>

      <UnstakeModal isOpen={isOpen} onClose={() => setIsOpen(false)} pool={pool} />
    </>
  )
}
