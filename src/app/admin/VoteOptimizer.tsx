'use client'

import BigNumber from 'bignumber.js'
import { useCallback, useMemo, useState } from 'react'
import { Address } from 'viem'
import { useChainId } from 'wagmi'

import AprDisplay from '@/components/apr'
import { PrimaryButton, TextButton } from '@/components/buttons/Button'
import IconGroup from '@/components/icongroup'
import Input from '@/components/input'
import Table from '@/components/table'
import { Paragraph, TextHeading } from '@/components/typography'
import { errorToast, successToast } from '@/lib/notify'
import { formatAmount } from '@/lib/utils'
import { useUserVotingAccountInfo, useVoteForGauges } from '@/state/veNFT/hooks'

interface PoolData {
  address: string
  chainId: number
  symbol: string
  totalSupply: number
  lpPrice: number
  tvl: number
  isFusion: boolean
  isGamma: boolean
  type: string
  title: string
  allowed0: boolean
  allowed1: boolean
  manager: string
  variant: string
  variantName: string
  points: any[]
  gauge: {
    apr: number
    minApr: number
    projectedApr: number
    voteApr: number
    totalSupply: number
    address: string
    fee: string
    bribe: string
    weight: number
    bribes: any
    bribesInUsd: number
    feeInUsd: number
    actualFeeInUsd: number
    isAlive: boolean
    rewardPerSecond: number
    tvl: number
  }
  token0: {
    address: string
    reserve: number
    logoURI?: string
  }
  token1: {
    address: string
    reserve: number
    logoURI?: string
  }
  volume: number
  fee: number
  pairAddress: string
}

interface OptimizationAllocation {
  poolAddress: string
  poolName: string
  votingPower: number
  votePercentage: number
  expectedReturn: number
  expectedFeeReturn: number
  expectedBribeReturn: number
  pool: PoolData
}

interface OptimizationResponse {
  totalExpectedReturn: number
  totalExpectedFeeReturn: number
  totalExpectedBribeReturn: number
  feeSharePercentage: number
  allocations: OptimizationAllocation[]
}

export function VoteOptimizer() {
  const chainId = useChainId()
  const { data: votingAccountInformation } = useUserVotingAccountInfo()
  const { mutateAsync: onVote, isPending: isExecuting } = useVoteForGauges()

  const [maxPools, setMaxPools] = useState<number>(3)
  const [optimizationData, setOptimizationData] = useState<OptimizationResponse | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string>('')
  const [showConfirmModal, setShowConfirmModal] = useState(false)

  const totalVotingPower = useMemo(
    () => votingAccountInformation?.epochVotes || new BigNumber(0),
    [votingAccountInformation?.epochVotes],
  )

  const fetchOptimization = useCallback(async () => {
    if (!chainId || !totalVotingPower || totalVotingPower.isZero()) {
      setError('Invalid voting power or chain ID')
      return
    }

    if (maxPools < 1 || maxPools > 20) {
      setError('Max pools must be between 1 and 20')
      return
    }

    setIsLoading(true)
    setError('')

    try {
      const response = await fetch(
        `https://managers-api-develop-b176f8fd71d2.herokuapp.com/optimizer/${chainId}/?votingPower=${totalVotingPower.toString()}&maxPools=${maxPools}`,
      )

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`)
      }

      const data: OptimizationResponse = await response.json()

      if (!data.allocations || data.allocations.length === 0) {
        throw new Error('No optimization results received')
      }

      setOptimizationData(data)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch optimization'
      setError(errorMessage)
      errorToast('Optimization failed', errorMessage)
    } finally {
      setIsLoading(false)
    }
  }, [chainId, totalVotingPower, maxPools])

  const executeOptimizedVotes = useCallback(async () => {
    if (!optimizationData) return

    try {
      setShowConfirmModal(false)

      const tokens = optimizationData.allocations.map(allocation => allocation.poolAddress as Address)
      const weights = optimizationData.allocations.map(allocation => Math.round(allocation.votePercentage * 100))

      await onVote({ tokens, weights, totalVotingPower })

      successToast('Optimized votes executed successfully')
      setOptimizationData(null)
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to execute votes'
      errorToast('Vote execution failed', errorMessage)
    }
  }, [optimizationData, onVote, totalVotingPower])

  const clearResults = useCallback(() => {
    setOptimizationData(null)
    setError('')
  }, [])

  const sortOptions = [
    {
      label: 'Pool',
      value: 'pool',
      width: 'lg:w-[25%]',
      isDesc: false,
    },
    {
      label: 'Vote %',
      value: 'percentage',
      width: 'lg:w-[15%]',
      isDesc: true,
    },
    {
      label: 'Expected Return',
      value: 'return',
      width: 'lg:w-[20%]',
      isDesc: true,
    },
    {
      label: 'Fee Return',
      value: 'feeReturn',
      width: 'lg:w-[15%]',
      isDesc: true,
    },
    {
      label: 'Bribe Return',
      value: 'bribeReturn',
      width: 'lg:w-[15%]',
      isDesc: true,
    },
    {
      label: 'APR',
      value: 'apr',
      width: 'lg:w-[10%]',
      isDesc: true,
    },
  ]

  const tableData =
    optimizationData?.allocations.map(allocation => ({
      pool: (
        <div className='flex items-center gap-3'>
          <IconGroup
            className='-space-x-2'
            classNames={{
              image: 'outline-2 w-7 h-7',
            }}
            logo1={allocation.pool.token0?.logoURI}
            logo2={allocation.pool.token1?.logoURI}
          />
          <div>
            <Paragraph className='font-semibold'>{allocation.pool.symbol}</Paragraph>
            <Paragraph className='text-xs text-neutral-400'>{allocation.pool.title}</Paragraph>
          </div>
        </div>
      ),
      percentage: (
        <Paragraph className='font-semibold text-primary-400'>{allocation.votePercentage.toFixed(2)}%</Paragraph>
      ),
      return: (
        <Paragraph className='font-semibold text-success-400'>${formatAmount(allocation.expectedReturn)}</Paragraph>
      ),
      feeReturn: <Paragraph>${formatAmount(allocation.expectedFeeReturn)}</Paragraph>,
      bribeReturn: <Paragraph>${formatAmount(allocation.expectedBribeReturn)}</Paragraph>,
      apr: <AprDisplay apr={allocation.pool.gauge?.voteApr || 0} className='text-sm' />,
    })) || []

  return (
    <div className='mt-8 rounded-lg bg-neutral-800 p-6'>
      <TextHeading className='mb-4 text-xl text-neutral-50'>Vote Optimizer</TextHeading>

      {/* Input Controls Section */}
      <div className='mb-6 space-y-4'>
        <div className='grid grid-cols-1 gap-4 lg:grid-cols-3'>
          <div>
            <Paragraph className='mb-2 text-sm text-neutral-400'>Max Pools</Paragraph>
            <Input
              type='number'
              val={maxPools.toString()}
              onChange={e => setMaxPools(Number(e.target.value))}
              className='w-full'
            />
          </div>
          <div>
            <Paragraph className='mb-2 text-sm text-neutral-400'>Chain ID </Paragraph>
            <Paragraph className='font-semibold'>{chainId || 'Not connected'}</Paragraph>
          </div>
          <div>
            <Paragraph className='mb-2 text-sm text-neutral-400'>Voting Power </Paragraph>
            <Paragraph className='font-semibold'>{formatAmount(totalVotingPower)}</Paragraph>
          </div>
        </div>

        <PrimaryButton
          onClick={fetchOptimization}
          disabled={isLoading || !chainId || totalVotingPower.isZero()}
          isLoading={isLoading}
          className='w-full lg:w-auto'
        >
          {isLoading ? 'Fetching optimization...' : 'Optimize Votes'}
        </PrimaryButton>

        {error && (
          <div className='rounded-lg border border-red-500/20 bg-red-900/20 p-3'>
            <Paragraph className='text-sm text-red-400'>{error}</Paragraph>
          </div>
        )}
      </div>

      {/* Results Display Section */}
      {optimizationData && (
        <div className='space-y-6'>
          {/* Summary Cards */}
          <div className='grid grid-cols-1 gap-4 lg:grid-cols-4'>
            <div className='rounded-lg bg-neutral-700 p-4'>
              <TextHeading className='text-lg text-success-400'>
                ${formatAmount(optimizationData.totalExpectedReturn)}
              </TextHeading>
              <Paragraph className='text-xs text-neutral-400'>Total Expected Return</Paragraph>
            </div>
            <div className='rounded-lg bg-neutral-700 p-4'>
              <TextHeading className='text-lg'>${formatAmount(optimizationData.totalExpectedFeeReturn)}</TextHeading>
              <Paragraph className='text-xs text-neutral-400'>Fee Return</Paragraph>
            </div>
            <div className='rounded-lg bg-neutral-700 p-4'>
              <TextHeading className='text-lg'>${formatAmount(optimizationData.totalExpectedBribeReturn)}</TextHeading>
              <Paragraph className='text-xs text-neutral-400'>Bribe Return</Paragraph>
            </div>
            <div className='rounded-lg bg-neutral-700 p-4'>
              <TextHeading className='text-lg'>{optimizationData.feeSharePercentage.toFixed(2)}%</TextHeading>
              <Paragraph className='text-xs text-neutral-400'>Fee Share</Paragraph>
            </div>
          </div>

          {/* Allocations Table */}
          <div>
            <TextHeading className='mb-4 text-lg'>Recommended Allocations</TextHeading>
            <Table
              sortOptions={sortOptions}
              data={tableData}
              sort={{ value: 'percentage', width: 'lg:w-[15%]', isDesc: true, label: 'Vote %' }}
              setSort={() => {}}
              currentPage={1}
              setCurrentPage={() => {}}
            />
          </div>

          {/* Execution Controls */}
          <div className='flex flex-col gap-3 lg:flex-row'>
            <PrimaryButton
              onClick={() => setShowConfirmModal(true)}
              disabled={isExecuting}
              isLoading={isExecuting}
              className='w-full lg:w-auto'
            >
              {isExecuting ? 'Executing Votes...' : 'Execute Optimized Votes'}
            </PrimaryButton>
            <TextButton onClick={clearResults} className='w-full lg:w-auto'>
              Clear Results
            </TextButton>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50'>
          <div className='w-full max-w-md rounded-lg bg-neutral-800 p-6'>
            <TextHeading className='mb-4 text-xl'>Confirm Vote Execution</TextHeading>
            <Paragraph className='mb-4 text-neutral-300'>
              Are you sure you want to execute these optimized votes? This will replace your current vote allocations.
            </Paragraph>
            <div className='mb-4 space-y-2'>
              {optimizationData?.allocations.map((allocation, index) => (
                <div key={index} className='flex justify-between'>
                  <Paragraph className='text-sm'>{allocation.pool.symbol}</Paragraph>
                  <Paragraph className='text-sm font-semibold'>{allocation.votePercentage.toFixed(2)}%</Paragraph>
                </div>
              ))}
            </div>
            <div className='flex gap-3'>
              <PrimaryButton
                onClick={executeOptimizedVotes}
                disabled={isExecuting}
                isLoading={isExecuting}
                className='flex-1'
              >
                Confirm
              </PrimaryButton>
              <TextButton onClick={() => setShowConfirmModal(false)} className='flex-1'>
                Cancel
              </TextButton>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
