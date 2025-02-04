import { useQueryClient } from '@tanstack/react-query'
import BigNumber from 'bignumber.js'
import { useEffect, useState } from 'react'
import { maxUint256, parseUnits } from 'viem'
import { useAccount, useChainId } from 'wagmi'

import TokenBadge from '@/components/badges/TokenBadge'
import { CONTRACTS } from '@/config'
import bulkBribePlacerAbi from '@/constant/abi/bulkBribePlacer'
import TokenModal from '@/modules/TokenModal'
import { useApproveToken, useCheckTokenAllowance, useProtocolTokens, useUserBalances } from '@/state/assets/hooks'
import type { Asset } from '@/state/assets/types'
import { writeAndWatchContract } from '@/state/transactions'

import { BribeDistribution, LastBribeTx } from '../utils'

export function BribeDistributor() {
  const queryClient = useQueryClient()
  const chainId = useChainId()
  const [bribes, setBribes] = useState<BribeDistribution[]>([])
  const [error, setError] = useState('')
  const [lastBribeTx, setLastBribeTx] = useState<LastBribeTx | null>(null)
  const [totalBribeAmount, setTotalBribeAmount] = useState(new BigNumber(0))
  const [selectedToken, setSelectedToken] = useState<Asset | null>(null)
  const [tokenPopup, setTokenPopup] = useState(false)
  const { isLoading: isLoadingAssets } = useUserBalances()
  const { bribeToken } = useProtocolTokens()
  const { address: userAddress } = useAccount()

  const { mutateAsync: approveOptions } = useApproveToken()

  // Only check allowance when we have a selected token and amount
  const shouldCheckAllowance = selectedToken?.address && totalBribeAmount.gt(0) && userAddress
  const { data: isBulkPlacerApproved = false, isLoading: isCheckingBulkAllowance } = useCheckTokenAllowance(
    shouldCheckAllowance
      ? {
          tokenAddress: selectedToken?.address,
          spender: CONTRACTS.bulkBribePlacer[chainId],
          amount: totalBribeAmount.toString(),
        }
      : {
          tokenAddress: '0x0000000000000000000000000000000000000000',
          spender: CONTRACTS.bulkBribePlacer[chainId],
          amount: '0',
        },
  )

  // Set initial token to bribeToken only once
  useEffect(() => {
    if (bribeToken && !selectedToken?.address) {
      setSelectedToken(bribeToken)
    }
  }, [bribeToken, selectedToken?.address])

  // Memoize the total amount calculation to prevent unnecessary updates
  useEffect(() => {
    try {
      if (!selectedToken || bribes.length === 0) {
        setTotalBribeAmount(new BigNumber(0))
        return
      }
      const parsedAmounts = bribes.map(b => parseUnits(b.amount || '0', selectedToken.decimals))
      const totalAmount = parsedAmounts.reduce((a, b) => a + b, 0n)
      setTotalBribeAmount(new BigNumber(totalAmount.toString()))
    } catch (err) {
      console.debug('Error calculating total:', err)
    }
  }, [bribes, selectedToken])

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

  const formatBalance = (token: Asset) => {
    if (!token.balance) return '0'
    return token.balance.dividedBy(new BigNumber(10).pow(token.decimals)).toString()
  }

  const handleDistribute = async () => {
    try {
      if (!selectedToken) {
        throw new Error('Please select a token first')
      }

      if (!isBulkPlacerApproved) {
        console.log('Approving bulk placer...')
        const result = await approveOptions({
          tokenAddress: selectedToken.address,
          spender: CONTRACTS.bulkBribePlacer[chainId],
          amount: maxUint256.toString(),
          symbol: selectedToken.symbol,
        })

        if (result?.status === 'success') {
          // Update the allowance cache without triggering a refresh
          queryClient.setQueryData(
            [
              'checkTokenAllowance',
              chainId,
              selectedToken.address,
              CONTRACTS.bulkBribePlacer[chainId],
              maxUint256.toString(),
            ],
            true,
          )
          return
        }
        return
      }

      console.log('Starting bribe distribution...')
      const parsedAmounts = bribes.map(b => parseUnits(b.amount, selectedToken.decimals))

      if (!selectedToken.balance || totalBribeAmount.isGreaterThan(selectedToken.balance)) {
        throw new Error(
          `Insufficient balance. You have ${formatBalance(selectedToken)} ${selectedToken.symbol} but trying to distribute ${totalBribeAmount.dividedBy(
            new BigNumber(10).pow(selectedToken.decimals),
          )} ${selectedToken.symbol}`,
        )
      }

      const bribePlacements = bribes.map((bribe, i) => [bribe.address, selectedToken.address, parsedAmounts[i]])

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

  if (isLoadingAssets) {
    return (
      <div className='mt-8 rounded-lg bg-gray-800 p-6'>
        <h2 className='mb-4 text-xl'>Batch Bribe Distribution</h2>
        <div className='flex items-center justify-center py-8'>
          <div className='text-sm text-gray-400'>Loading available tokens...</div>
        </div>
      </div>
    )
  }

  return (
    <div className='mt-8 rounded-lg bg-gray-800 p-6'>
      <h2 className='mb-4 text-xl'>Batch Bribe Distribution</h2>
      <div className='space-y-4'>
        <div className='flex w-full gap-4'>
          <div className='flex flex-col gap-2'>
            <div className='rounded-xl border border-neutral-700 p-4'>
              <TokenBadge asset={selectedToken} onClick={() => setTokenPopup(true)} className='cursor-pointer' />
            </div>
            <div className='text-sm text-gray-400'>
              Balance: {selectedToken ? formatBalance(selectedToken) : '0'} {selectedToken?.symbol || ''}
            </div>
            <div className='text-sm text-gray-400'>
              Total Distribution:{' '}
              {selectedToken
                ? totalBribeAmount.dividedBy(new BigNumber(10).pow(selectedToken.decimals)).toString()
                : '0'}{' '}
              {selectedToken?.symbol || ''}
            </div>
          </div>

          <div className='flex-1 space-y-2'>
            <textarea
              placeholder='Paste addresses and amounts (one per line, format: address,amount)'
              className='h-32 w-full rounded-lg bg-gray-900 px-3 py-2 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-blue-500'
              onChange={handleTextareaChange}
            />
            <div className='text-sm text-gray-400'>Format: address,amount (one per line)</div>
          </div>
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
              !selectedToken ||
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

      {error && <div className='mt-4 text-sm text-red-500'>{error}</div>}

      {lastBribeTx && (
        <div className='mt-4 rounded-lg bg-gray-800 p-4'>
          <h3 className='text-lg font-semibold'>Last Bribe Distribution</h3>
          <div className='mt-2 space-y-2'>
            {lastBribeTx.amounts.map(({ amount }, i) => (
              <div key={i} className='flex items-center justify-between text-sm'>
                <span>
                  {amount} {selectedToken?.symbol}
                </span>
              </div>
            ))}
            <div className='text-xs text-gray-500'>{new Date(lastBribeTx.timestamp).toLocaleString()}</div>
          </div>
        </div>
      )}

      <TokenModal
        popup={tokenPopup}
        setPopup={setTokenPopup}
        selectedAsset={selectedToken}
        setSelectedAsset={setSelectedToken}
        otherAsset={null}
        setOtherAsset={() => {}}
      />
    </div>
  )
}
