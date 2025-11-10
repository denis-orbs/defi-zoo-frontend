import BigNumber from 'bignumber.js'
import { useEffect, useMemo, useState } from 'react'
import { useAccount } from 'wagmi'

import { PrimaryButton } from '@/components/buttons/Button'
import BalanceInput from '@/components/input/BalanceInput'
import { LoadingIndicator } from '@/components/loadingIndicator'
import { TextHeading } from '@/components/typography'
import { useUserBalances } from '@/state/assets'
import { useGammaAddAndStake, useGammaDepositAmount } from '@/state/gamma/hooks'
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
  // const { data: gammaPoolRange } = useGammaPoolRange(pool)
  const { mutate: addAndStake, isPending } = useGammaAddAndStake()
  const { isConnected } = useAccount()
  const { data: assets } = useUserBalances()

  // Get optimal deposit amount
  const {
    data: depositAmounts,
    isLoading: isDepositAmountLoading,
    // isPending: isDepositAmountPending,
  } = useGammaDepositAmount(pool, inputToken === 'token0' ? token0Amount : token1Amount, inputToken)

  const token0Balance = useMemo(() => {
    if (!assets || !pool?.token0) return '0'
    const balance = assets.find(
      a => a.address?.toLowerCase() === pool.token0?.address?.toLowerCase() && a.chainId === pool.token0?.chainId,
    )
    return balance?.formattedBalance || pool.token0?.formattedBalance || '0'
  }, [assets, pool?.token0])

  const token1Balance = useMemo(() => {
    if (!assets || !pool?.token1) return '0'
    const balance = assets.find(
      a => a.address?.toLowerCase() === pool.token1?.address?.toLowerCase() && a.chainId === pool.token1?.chainId,
    )
    return balance?.formattedBalance || pool.token1?.formattedBalance || '0'
  }, [assets, pool?.token1])

  const hasInsufficientBalance = useMemo(() => {
    if (!token0Amount && !token1Amount) return false

    const token0Insufficient = token0Amount && new BigNumber(token0Amount).isGreaterThan(token0Balance)
    const token1Insufficient = token1Amount && new BigNumber(token1Amount).isGreaterThan(token1Balance)

    return token0Insufficient || token1Insufficient
  }, [token0Amount, token1Amount, token0Balance, token1Balance])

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

  // Calculate ratio warning
  // const showRatioWarning = () => {
  //   if (!token0Amount || !token1Amount || !pool.token0?.price || !pool.token1?.price) return false

  //   const token0Value = Number(token0Amount) * pool.token0.price
  //   const token1Value = Number(token1Amount) * pool.token1.price
  //   const totalValue = token0Value + token1Value

  //   if (totalValue === 0) return false

  //   const token0Ratio = token0Value / totalValue
  //   return token0Ratio < 0.4 || token0Ratio > 0.6
  // }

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
        <TextHeading className='mb-2 text-lg'>
          Gamma {pool?.v4PoolId ? 'V4' : 'V3'} {pool?.type} Strategy
        </TextHeading>
        <div>
          {/* {showRatioWarning() && !isDepositAmountLoading && !isDepositAmountPending && (
            <div className='mt-2 text-sm text-warn-500'>
              ⚠️ Please note: Our strategies are still being optimized. Deposit ratios may deviate from withdraw ratios.
            </div>
          )} */}
        </div>

        {/* {gammaPoolRange && (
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
        )} */}
      </div>

      {/* Add liquidity button */}
      <PrimaryButton
        onClick={handleDeposit}
        disabled={
          isPending ||
          !token0Amount ||
          !token1Amount ||
          !isConnected ||
          hasInsufficientBalance ||
          isDepositAmountLoading
        }
        className='mt-4 w-full'
      >
        {isPending ? (
          <div className='flex items-center justify-center gap-2'>
            <LoadingIndicator color='primary' className='h-4 w-4' />
            <span>Adding Liquidity...</span>
          </div>
        ) : !isConnected ? (
          'Connect Wallet'
        ) : hasInsufficientBalance ? (
          'Insufficient Balance'
        ) : isDepositAmountLoading ? (
          'Calculating Amount...'
        ) : (
          'Add Liquidity and Stake'
        )}
      </PrimaryButton>
    </div>
  )
}
