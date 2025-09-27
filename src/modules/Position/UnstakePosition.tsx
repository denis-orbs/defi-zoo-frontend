'use client'

import { useState } from 'react'

import { PrimaryButton } from '@/components/buttons/Button'
import DoubleInput from '@/components/input/DoubleInput'
import { useGaugeUnstake } from '@/state/pools/hooks'
import { Pool } from '@/state/pools/types'

export default function UnstakePosition({ pair }: { pair: Pool }) {
  const [amount, setAmount] = useState('')
  const balance = pair.account?.gaugeBalance
  const { mutate: onGaugeUnstake, isPending: unstakePending } = useGaugeUnstake()

  return (
    <div className='flex flex-col gap-5 p-3 lg:px-6'>
      <DoubleInput title='Amount' pair={pair} balance={balance} amount={amount} onAmountChange={setAmount} autoFocus />
      <PrimaryButton
        className='w-full'
        disabled={unstakePending}
        onClick={() => {
          onGaugeUnstake({ pool: pair, amount: Number(amount) })
        }}
      >
        {unstakePending ? 'Unstaking...' : 'Unstake'}
      </PrimaryButton>
    </div>
  )
}
