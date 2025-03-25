'use client'

import BigNumber from 'bignumber.js'
import Image from 'next/image'
import React, { useState } from 'react'

import { EmphasisButton, OutlinedButton } from '@/components/buttons/Button'
import DoubleInput from '@/components/input/DoubleInput'
import { LoadingIndicator } from '@/components/loadingIndicator'
import Modal from '@/components/modal'
import { TextHeading } from '@/components/typography'
import { usePreMiningUnstake } from '@/state/preMining/hooks'
import { PreMiningPool } from '@/state/preMining/types'

interface UnstakeModalProps {
  isOpen: boolean
  onClose: () => void
  pool: PreMiningPool
}

export default function UnstakeModal({ isOpen, onClose, pool }: UnstakeModalProps) {
  const [amount, setAmount] = useState('')
  const { mutateAsync: unstake, isPending: isUnstakePending } = usePreMiningUnstake()

  const handleUnstake = async () => {
    if (!amount || Number(amount) <= 0) return

    try {
      await unstake({
        pool,
        amount,
      })
      onClose()
      setAmount('')
    } catch (error) {
      console.error('Unstake error:', error)
    }
  }

  const stakedBalance = pool.account?.stakedBalance || new BigNumber(0)
  const stakedBalanceFormatted = stakedBalance.dividedBy(1e18)

  return (
    <Modal
      isOpen={isOpen}
      closeModal={onClose}
      title='Unstake LP'
      zIndex={50}
      isIntl={false}
      background='bg-neutral-900'
    >
      <div className='flex flex-col gap-6 p-6'>
        <div className='mb-4 flex items-center gap-3'>
          <div className='flex -space-x-2'>
            <Image
              src={pool.token0.logoURI}
              alt={pool.token0.symbol}
              className='h-8 w-8 rounded-full border-2 border-neutral-900'
              width={32}
              height={32}
            />
            <Image
              src={pool.token1.logoURI}
              alt={pool.token1.symbol}
              className='h-8 w-8 rounded-full border-2 border-neutral-900'
              width={32}
              height={32}
            />
          </div>
          <TextHeading className='text-lg'>Unstake {pool.symbol}</TextHeading>
        </div>

        <DoubleInput
          title='Amount to Unstake'
          pair={pool}
          balance={stakedBalanceFormatted}
          amount={amount}
          onAmountChange={setAmount}
          autoFocus
        />

        <div className='flex gap-3'>
          <OutlinedButton onClick={onClose} className='flex-1'>
            Cancel
          </OutlinedButton>
          <EmphasisButton
            onClick={handleUnstake}
            disabled={isUnstakePending || !amount || Number(amount) <= 0 || !stakedBalance.gt(0)}
            className='flex-1'
          >
            {isUnstakePending ? (
              <div className='flex items-center justify-center gap-2'>
                <LoadingIndicator color='primary' className='h-4 w-4' />
                <span>Unstaking...</span>
              </div>
            ) : (
              'Unstake LP'
            )}
          </EmphasisButton>
        </div>
      </div>
    </Modal>
  )
}
