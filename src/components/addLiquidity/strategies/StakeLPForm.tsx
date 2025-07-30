import Image from 'next/image'
import { useState } from 'react'
import { useAccount } from 'wagmi'

import { PrimaryButton, TextButton } from '@/components/buttons/Button'
import DoubleInput from '@/components/input/DoubleInput'
import { LoadingIndicator } from '@/components/loadingIndicator'
import { TextHeading } from '@/components/typography'
import { Pool, useSmartStake } from '@/state/pools'

interface StakeLPFormProps {
  pool: Pool
  onCancel: () => void
}

export default function StakeLPForm({ pool, onCancel }: StakeLPFormProps) {
  const [amount, setAmount] = useState('')
  const { mutate: stake, isPending } = useSmartStake()
  const { isConnected } = useAccount()

  const balance = pool.account.lpBalance

  const handleStake = () => {
    if (!amount || Number(amount) <= 0) return

    // Round the amount to 6 decimal places to avoid precision issues
    const roundedAmount = Number(amount).toFixed(6)

    stake({
      pool,
      amount: roundedAmount,
    })
  }

  return (
    <div className='rounded-lg border border-neutral-800 bg-neutral-900 p-4'>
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
        <TextHeading className='text-lg'>Stake LP Tokens</TextHeading>
      </div>

      <div className='mb-4'>
        <DoubleInput
          title='Amount to Stake'
          pair={pool}
          balance={balance}
          amount={amount}
          onAmountChange={setAmount}
          autoFocus
        />
      </div>

      <div className='flex gap-2'>
        <TextButton className='flex-1' onClick={onCancel}>
          Cancel
        </TextButton>
        <PrimaryButton
          className='flex-1'
          disabled={isPending || !amount || Number(amount) <= 0 || !isConnected}
          onClick={handleStake}
        >
          {isPending ? (
            <div className='flex items-center justify-center gap-2'>
              <LoadingIndicator color='primary' className='h-4 w-4' />
              <span>Staking...</span>
            </div>
          ) : (
            'Stake LP'
          )}
        </PrimaryButton>
      </div>
    </div>
  )
}
