import { useQueryClient } from '@tanstack/react-query'
import BigNumber from 'bignumber.js'
import { useEffect, useState } from 'react'
import { maxUint256, parseUnits } from 'viem'
import { useChainId } from 'wagmi'

import { CONTRACTS } from '@/config'
import bulkBribePlacerAbi from '@/constant/abi/bulkBribePlacer'
import { useApproveToken, useCheckTokenAllowance } from '@/state/assets/hooks'
import type { Token } from '@/state/assets/types'
import { writeAndWatchContract } from '@/state/transactions'

import { BribeDistribution, LastBribeTx } from '../utils'

interface BribeDistributorProps {
  bribeToken: Token
}

export function BribeDistributor({ bribeToken }: BribeDistributorProps) {
  const queryClient = useQueryClient()
  const chainId = useChainId()
  const [bribes, setBribes] = useState<BribeDistribution[]>([])
  const [error, setError] = useState('')
  const [lastBribeTx, setLastBribeTx] = useState<LastBribeTx | null>(null)
  const [totalBribeAmount, setTotalBribeAmount] = useState(new BigNumber(0))

  const { mutateAsync: approveOptions } = useApproveToken()
  const { data: isBulkPlacerApproved, isLoading: isCheckingBulkAllowance } = useCheckTokenAllowance({
    tokenAddress: bribeToken?.address,
    spender: CONTRACTS.bulkBribePlacer[chainId],
    amount: totalBribeAmount.toString(),
  })

  // Calculate total amount whenever bribes change
  useEffect(() => {
    try {
      const parsedAmounts = bribes.map(b => parseUnits(b.amount || '0', bribeToken.decimals))
      const totalAmount = parsedAmounts.reduce((a, b) => a + b, 0n)
      setTotalBribeAmount(new BigNumber(totalAmount.toString()))
    } catch (err) {
      // Ignore parsing errors during user input
      console.debug('Error calculating total:', err)
    }
  }, [bribes, bribeToken.decimals])

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const lines = e.target.value.split('\n').filter(line => line.trim())
    const parsed = lines
      .map(line => {
        const [address, amount] = line.split(',').map(s => s.trim())
        return { address, amount }
      })
      .filter(({ address, amount }) => address && amount)
    setBribes(parsed)
  }

  const addEmptyBribe = () => setBribes([...bribes, { address: '', amount: '' }])

  const removeBribe = (index: number) => {
    setBribes(bribes.filter((_, i) => i !== index))
  }

  const updateBribe = (index: number, field: keyof BribeDistribution, value: string) => {
    const newBribes = [...bribes]
    newBribes[index] = { ...newBribes[index], [field]: value }
    setBribes(newBribes)
  }

  const formatBalance = (token: Token) => {
    if (!token.balance) return '0'
    return token.balance.dividedBy(new BigNumber(10).pow(token.decimals)).toString()
  }

  const handleDistribute = async () => {
    try {
      if (!isBulkPlacerApproved) {
        console.log('Approving bulk placer...')
        await approveOptions({
          tokenAddress: bribeToken.address,
          spender: CONTRACTS.bulkBribePlacer[chainId],
          amount: maxUint256.toString(),
          symbol: bribeToken.symbol,
        })
        await queryClient.invalidateQueries({ queryKey: ['checkTokenAllowance'] })
        return
      }

      console.log('Starting bribe distribution...')
      const parsedAmounts = bribes.map(b => parseUnits(b.amount, bribeToken.decimals))

      if (!bribeToken.balance || totalBribeAmount.isGreaterThan(bribeToken.balance)) {
        throw new Error(
          `Insufficient balance. You have ${formatBalance(bribeToken)} ${bribeToken.symbol} but trying to distribute ${totalBribeAmount.dividedBy(
            new BigNumber(10).pow(bribeToken.decimals),
          )} ${bribeToken.symbol}`,
        )
      }

      const bribePlacements = bribes.map((bribe, i) => [bribe.address, bribeToken.address, parsedAmounts[i]])

      console.log('Bribe placements:', bribePlacements)
      const distributionReceipt = await writeAndWatchContract({
        address: CONTRACTS.bulkBribePlacer[chainId],
        abi: bulkBribePlacerAbi,
        functionName: 'bulkApproveAndNotify',
        args: [bribePlacements],
        title: 'Distribute All Bribes',
        description: `Distributing bribes to ${bribes.length} contracts`,
      })

      if (distributionReceipt.status !== 'success') {
        throw new Error('Failed to distribute bribes')
      }

      console.log('All bribes processed successfully')
      await queryClient.invalidateQueries({ queryKey: ['bribes'] })
      setLastBribeTx({
        hash: distributionReceipt.transactionHash,
        amounts: bribes.map(b => ({
          amount: b.amount,
          recipient: b.address,
        })),
        timestamp: Date.now(),
      })
      setBribes([])
    } catch (err) {
      console.error('Bribe distribution error:', err)
      setError(`Failed to distribute bribes: ${err.message}`)
    }
  }

  return (
    <div className='mt-8 rounded-lg bg-gray-800 p-6'>
      <h2 className='mb-4 text-xl'>Batch Bribe Distribution</h2>
      <div className='space-y-4'>
        <div className='flex flex-col space-y-4'>
          <div className='space-y-2'>
            <textarea
              placeholder='Paste addresses and amounts (one per line, format: address,amount)'
              className='h-32 w-full rounded-lg bg-gray-900 px-3 py-2 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
              onChange={handleTextareaChange}
            />
            <div className='text-sm text-gray-400'>Format: address,amount (one per line)</div>
          </div>

          <div className='flex items-center space-x-2'>
            <div className='h-px flex-grow bg-gray-700' />
            <span className='text-sm text-gray-400'>OR add manually</span>
            <div className='h-px flex-grow bg-gray-700' />
          </div>

          {bribes.map((bribe, index) => (
            <div key={index} className='flex items-center space-x-4'>
              <input
                type='text'
                value={bribe.address}
                onChange={e => updateBribe(index, 'address', e.target.value)}
                placeholder='Bribe Contract Address'
                className='flex-1 rounded-lg bg-gray-900 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500'
              />
              <input
                type='number'
                value={bribe.amount}
                onChange={e => updateBribe(index, 'amount', e.target.value)}
                placeholder='Amount'
                className='w-48 rounded-lg bg-gray-900 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500'
              />
              <button
                type='button'
                onClick={() => removeBribe(index)}
                className='rounded-lg bg-red-600 px-4 py-2 hover:bg-red-700'
              >
                Remove
              </button>
            </div>
          ))}

          <div className='flex justify-between'>
            <button
              type='button'
              onClick={addEmptyBribe}
              className='rounded-lg bg-green-600 px-4 py-2 hover:bg-green-700'
            >
              Add Bribe
            </button>

            <button
              type='button'
              onClick={handleDistribute}
              disabled={
                bribes.length === 0 ||
                bribes.some(b => !b.address || !b.amount || b.amount === '0') ||
                isCheckingBulkAllowance
              }
              className='rounded-lg bg-blue-600 px-4 py-2 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50'
            >
              {isCheckingBulkAllowance
                ? 'Checking Allowance...'
                : !isBulkPlacerApproved
                  ? 'Approve Token'
                  : 'Distribute Bribes'}
            </button>
          </div>
        </div>
      </div>

      {error && <div className='mt-4 text-sm text-red-500'>{error}</div>}

      {lastBribeTx && (
        <div className='mt-4 rounded-lg bg-gray-800 p-4'>
          <h3 className='text-lg font-semibold'>Last Bribe Distribution</h3>
          <div className='mt-2 space-y-2'>
            {lastBribeTx.amounts.map(({ amount }, i) => (
              <div key={i} className='flex items-center justify-between text-sm'>
                <span>
                  {amount} {bribeToken?.symbol}
                </span>
              </div>
            ))}
            <div className='text-xs text-gray-500'>{new Date(lastBribeTx.timestamp).toLocaleString()}</div>
          </div>
        </div>
      )}
    </div>
  )
}
