import { useEffect, useState } from 'react'
import { useAccount } from 'wagmi'

import { PrimaryButton } from '@/components/buttons/Button'
import BalanceInput from '@/components/input/BalanceInput'
import { LoadingIndicator } from '@/components/loadingIndicator'
import { Paragraph, TextHeading } from '@/components/typography'
import { useGammaAddAndStake, useGammaDepositAmount, useGammaPoolRange } from '@/state/gamma/hooks'
import { Pool } from '@/state/pools/types'

interface AddGammaProps {
  pool: Pool
  token0Amount: string
  token1Amount: string
  setToken0Amount: (amount: string) => void
  setToken1Amount: (amount: string) => void
}

export default function AddGamma({
  pool,
  token0Amount,
  token1Amount,
  setToken0Amount,
  setToken1Amount,
}: AddGammaProps) {
  const [inputToken, setInputToken] = useState<'token0' | 'token1'>('token0')
  const { data: gammaPoolRange } = useGammaPoolRange(pool)
  const { mutate: addAndStake, isPending } = useGammaAddAndStake()
  const { isConnected } = useAccount()

  // Get optimal deposit amount
  const { data: depositAmounts } = useGammaDepositAmount(
    pool,
    inputToken === 'token0' ? token0Amount : token1Amount,
    inputToken,
  )

  // Update the other token amount when one changes
  useEffect(() => {
    if (inputToken === 'token0' && token0Amount && depositAmounts?.token1) {
      setToken1Amount(depositAmounts.token1)
    } else if (inputToken === 'token1' && token1Amount && depositAmounts?.token0) {
      setToken0Amount(depositAmounts.token0)
    }
  }, [depositAmounts, inputToken, token0Amount, token1Amount, setToken0Amount, setToken1Amount])

  // Handle deposit
  const handleDeposit = () => {
    if (!pool || !token0Amount || !token1Amount) return

    addAndStake({
      pool,
      amount0: token0Amount,
      amount1: token1Amount,
    })
  }

  return (
    <div className='flex flex-col'>
      {/* Token inputs */}
      <div className='space-y-3'>
        <BalanceInput
          title={`${pool?.token0?.symbol} Amount`}
          asset={pool.token0}
          setAsset={null}
          amount={token0Amount}
          onAmountChange={value => {
            setToken0Amount(value)
            setInputToken('token0')
            if (!value) {
              setToken1Amount('')
            }
          }}
          autoFocus
        />

        <BalanceInput
          title={`${pool?.token1?.symbol} Amount`}
          asset={pool.token1}
          setAsset={null}
          amount={token1Amount}
          onAmountChange={value => {
            setToken1Amount(value)
            setInputToken('token1')
            if (!value) {
              setToken0Amount('')
            }
          }}
        />
      </div>

      {/* Strategy information */}
      <div className='mt-4 rounded-lg border border-neutral-800 bg-neutral-900 p-4'>
        <TextHeading className='mb-2 text-lg'>Gamma Strategy</TextHeading>
        <Paragraph className='mb-3 text-sm text-neutral-300'>
          This pool uses an automated strategy that optimizes liquidity based on the current price range.
        </Paragraph>

        {gammaPoolRange && (
          <>
            <div className='mb-2 flex justify-between'>
              <span className='font-medium text-neutral-100'>Current Price:</span>
              <span className='text-neutral-100'>{(1.0001 ** Number(gammaPoolRange.currentTick)).toFixed(6)}</span>
            </div>
            <div className='mb-2 flex justify-between'>
              <span className='font-medium text-neutral-100'>Range:</span>
              <span className='text-neutral-100'>
                {gammaPoolRange.min.toFixed(4)} - {gammaPoolRange.max.toFixed(4)}
              </span>
            </div>
          </>
        )}

        <div className='mb-2 flex justify-between'>
          <span className='font-medium text-neutral-100'>APR:</span>
          <span className='text-neutral-100'>{pool.gauge?.apr ? `${pool.gauge.apr.toFixed(2)}%` : 'N/A'}</span>
        </div>

        <div className='mb-2 flex justify-between'>
          <span className='font-medium text-neutral-100'>TVL:</span>
          <span className='text-neutral-100'>
            ${pool.tvl ? Number(pool.tvl.dividedBy(1e18).toString()).toLocaleString() : 'N/A'}
          </span>
        </div>
      </div>

      {/* Add liquidity button */}
      <PrimaryButton
        onClick={handleDeposit}
        disabled={isPending || !token0Amount || !token1Amount || !isConnected}
        className='mt-4 w-full'
      >
        {isPending ? (
          <div className='flex items-center justify-center gap-2'>
            <LoadingIndicator color='primary' className='h-4 w-4' />
            <span>Adding Liquidity...</span>
          </div>
        ) : !isConnected ? (
          'Connect Wallet'
        ) : (
          'Add Liquidity and Stake'
        )}
      </PrimaryButton>
    </div>
  )
}
