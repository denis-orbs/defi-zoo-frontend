'use client'

import React, { useState } from 'react'

import ManageLiquidityModalV2 from '@/components/addLiquidity/manageLiquidityModal'
import { usePreMiningUnstake } from '@/state/preMining/hooks'

export function AddStakeButton({ pool }) {
  const [isManageOpen, setIsManageOpen] = useState(false)

  return (
    <>
      <button onClick={() => setIsManageOpen(true)} className='inline-block' type='button'>
        <span className='inline-flex h-9 items-center justify-center rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50'>
          Add & Stake
        </span>
      </button>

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
    <button onClick={handleUnstake} disabled={isUnstaking || isUnstakePending} className='inline-block' type='button'>
      <span className='inline-flex h-9 items-center justify-center rounded-lg border border-neutral-700 bg-neutral-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-neutral-800 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50'>
        {isUnstaking || isUnstakePending ? 'Unstaking...' : 'Unstake'}
      </span>
    </button>
  )
}
