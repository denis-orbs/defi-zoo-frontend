import Image from 'next/image'
import { useMemo, useState } from 'react'
import { useAccount } from 'wagmi'

import { PrimaryButton, TextButton } from '@/components/buttons/Button'
import DoubleInput from '@/components/input/DoubleInput'
import { LoadingIndicator } from '@/components/loadingIndicator'
import { Paragraph, TextHeading } from '@/components/typography'
import { formatAmount } from '@/lib/utils'
import { useGammaRemove } from '@/state/gamma/hooks'
import { Pool } from '@/state/pools'

interface RemoveLiquidityFormProps {
  pool: Pool
  onCancel: () => void
}

export default function RemoveLiquidityForm({ pool, onCancel }: RemoveLiquidityFormProps) {
  const [amount, setAmount] = useState('')
  const { mutate: remove, isPending } = useGammaRemove()
  const { isConnected } = useAccount()

  const balance = pool.account.lpBalance

  // Calculate expected token amounts
  const token0Amount = useMemo(
    () => pool.token0.reserve && (pool.token0.reserve * (Number(amount) || 0)) / pool.totalSupply,
    [pool, amount],
  )

  const token1Amount = useMemo(() => (pool.token1.reserve * (Number(amount) || 0)) / pool.totalSupply, [pool, amount])

  const handleRemove = () => {
    if (!amount || Number(amount) <= 0) return

    remove({
      pool,
      amount,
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
        <TextHeading className='text-lg'>Remove Liquidity</TextHeading>
      </div>

      <div className='mb-4'>
        <DoubleInput
          title='Amount'
          pair={pool}
          balance={balance}
          amount={amount}
          onAmountChange={setAmount}
          autoFocus
        />
      </div>

      <div className='mb-4 mt-4'>
        <TextHeading className='mb-2 text-lg'>You will receive</TextHeading>
        <div className='flex flex-col gap-2'>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-2'>
              <Image
                src={pool.token0.logoURI}
                alt={pool.token0.symbol}
                className='h-5 w-5 rounded-full'
                width={20}
                height={20}
              />
              <Paragraph>{pool.token0.symbol}</Paragraph>
            </div>
            <Paragraph>{formatAmount(token0Amount)}</Paragraph>
          </div>
          <div className='flex items-center justify-between'>
            <div className='flex items-center gap-2'>
              <Image
                src={pool.token1.logoURI}
                alt={pool.token1.symbol}
                className='h-5 w-5 rounded-full'
                width={20}
                height={20}
              />
              <Paragraph>{pool.token1.symbol}</Paragraph>
            </div>
            <Paragraph>{formatAmount(token1Amount)}</Paragraph>
          </div>
        </div>
      </div>

      <div className='flex gap-2'>
        <TextButton className='flex-1' onClick={onCancel}>
          Cancel
        </TextButton>
        <PrimaryButton
          className='flex-1'
          disabled={isPending || !amount || Number(amount) <= 0 || !isConnected}
          onClick={handleRemove}
        >
          {isPending ? (
            <div className='flex items-center justify-center gap-2'>
              <LoadingIndicator color='primary' className='h-4 w-4' />
              <span>Removing...</span>
            </div>
          ) : (
            'Remove'
          )}
        </PrimaryButton>
      </div>
    </div>
  )
}
