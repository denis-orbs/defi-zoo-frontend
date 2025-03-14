'use client'

import React, { useState } from 'react'

import ManageLiquidityModalV2 from '@/components/addLiquidity/manageLiquidityModal'
import { EmphasisButton } from '@/components/buttons/Button'
import { usePreMiningUnstake } from '@/state/preMining/hooks'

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
  const [isUnstaking, setIsUnstaking] = useState(false)
  const { mutateAsync: unstake, isPending: isUnstakePending } = usePreMiningUnstake()

  const handleUnstake = async () => {
    if (!pool.account?.stakedBalance) return

    setIsUnstaking(true)
    try {
      // Get the staked balance from the pool account
      const stakedBalance = pool.account.stakedBalance.dividedBy(1e18).toString()
      console.log('stakedBalance', stakedBalance)
      await unstake({
        pool,
        amount: stakedBalance,
      })
    } catch (error) {
      console.error('Unstake error:', error)
    } finally {
      setIsUnstaking(false)
    }
  }

  // Only render if user has staked tokens
  if (!pool.account?.stakedBalance || !pool.account.stakedBalance.gt(0)) {
    return null
  }

  return (
    <EmphasisButton onClick={handleUnstake} disabled={isUnstaking || isUnstakePending} className='w-full lg:w-fit'>
      {isUnstaking || isUnstakePending ? 'Unstaking...' : 'Unstake'}
    </EmphasisButton>
  )
}
