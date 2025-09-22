import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useState } from 'react'

import { formatAmount } from '@/lib/utils'
import { usePools } from '@/state/pools/hooks'
import { useUserVotingAccountInfo, useVoteForGauges } from '@/state/veNFT/hooks'

import { LastVoteTx, VoteDistribution } from './utils'

export function BatchVoter() {
  const queryClient = useQueryClient()
  const [votes, setVotes] = useState<VoteDistribution[]>([])
  const [error, setError] = useState('')
  const [lastVoteTx, setLastVoteTx] = useState<LastVoteTx | null>(null)
  const [totalPercentage, setTotalPercentage] = useState(0)
  const { data: votingAccountInformation } = useUserVotingAccountInfo()
  const { mutateAsync: onVote, isPending: votePending } = useVoteForGauges()
  const { data: pools } = usePools()

  // Function to get pool information by address
  const getPoolInfo = (address: string) => {
    if (!pools || !address) return null
    return pools.find(pool => pool.address.toLowerCase() === address.toLowerCase())
  }

  // Calculate total percentage
  useEffect(() => {
    const total = votes.reduce((sum, vote) => {
      const percentage = parseFloat(vote.percentage) || 0
      return sum + percentage
    }, 0)
    setTotalPercentage(total)
  }, [votes])

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const lines = e.target.value.split('\n').filter(line => line.trim())
    const parsed = lines
      .map(line => {
        const [address, percentage] = line.split(',').map(s => s.trim())
        return { address, percentage }
      })
      .filter(({ address, percentage }) => address && percentage)
    setVotes(parsed)
  }

  const addEmptyVote = () => setVotes([...votes, { address: '', percentage: '' }])

  const removeVote = (index: number) => {
    setVotes(votes.filter((_, i) => i !== index))
  }

  const updateVote = (index: number, field: keyof VoteDistribution, value: string) => {
    const newVotes = [...votes]
    newVotes[index] = { ...newVotes[index], [field]: value }
    setVotes(newVotes)
  }

  const handleVote = async () => {
    try {
      if (!votingAccountInformation?.epochVotes || votingAccountInformation.epochVotes.isZero()) {
        throw new Error('No voting power available')
      }

      if (Math.abs(totalPercentage - 100) > 0.01) {
        throw new Error('Total percentage must equal 100%')
      }

      if (votes.length === 0) {
        throw new Error('Please add at least one vote')
      }

      // Validate all votes have valid data
      const invalidVotes = votes.filter(vote => !vote.address || !vote.percentage || parseFloat(vote.percentage) <= 0)
      if (invalidVotes.length > 0) {
        throw new Error('All votes must have valid LP address and percentage > 0')
      }

      const tokens = votes.map(vote => vote.address as `0x${string}`)
      const weights = votes.map(vote => Math.round(parseFloat(vote.percentage) * 100)) // Convert to basis points

      console.log('Starting batch voting...')
      console.log('Tokens:', tokens)
      console.log('Weights:', weights)

      const voteReceipt = await onVote({
        tokens,
        weights,
        totalVotingPower: votingAccountInformation.epochVotes,
      })

      // Only clear the form and update state if we get a transaction hash
      if (voteReceipt && 'transactionHash' in voteReceipt) {
        console.log('All votes processed successfully')
        await queryClient.invalidateQueries({ queryKey: ['votingAccountInfo'] })
        await queryClient.invalidateQueries({ queryKey: ['gauges'] })
        setLastVoteTx({
          hash: voteReceipt.transactionHash,
          votes: votes.map(vote => ({
            address: vote.address,
            percentage: vote.percentage,
          })),
          timestamp: Date.now(),
        })
        setVotes([])
      } else {
        throw new Error('Failed to cast votes')
      }
    } catch (err) {
      console.error('Vote casting error:', err)
      setError(`Failed to cast votes: ${err.message}`)
    }
  }

  const isVotingPowerAvailable = votingAccountInformation?.epochVotes && !votingAccountInformation.epochVotes.isZero()
  const isPercentageValid = Math.abs(totalPercentage - 100) < 0.01
  const hasValidVotes =
    votes.length > 0 && votes.every(vote => vote.address && vote.percentage && parseFloat(vote.percentage) > 0)

  return (
    <div className='mt-8 rounded-lg bg-neutral-800 p-6'>
      <h2 className='mb-4 text-xl text-neutral-50'>Batch Vote Distribution</h2>
      <div className='space-y-4'>
        <div className='flex w-full gap-4'>
          <div className='flex flex-col gap-2'>
            <div className='rounded-xl border border-neutral-700 p-4'>
              <div className='text-sm text-neutral-400'>Voting Power</div>
              <div className='text-lg font-semibold text-neutral-50'>
                {votingAccountInformation?.epochVotes ? formatAmount(votingAccountInformation.epochVotes) : '0'} veNFT
              </div>
            </div>
            <div className='text-sm text-neutral-400'>Total Percentage: {totalPercentage.toFixed(2)}%</div>
            <div className={`text-sm ${isPercentageValid ? 'text-success-500' : 'text-error-500'}`}>
              {isPercentageValid ? '✓ Valid (100%)' : '✗ Must equal 100%'}
            </div>
          </div>

          <div className='flex-1 space-y-2'>
            <textarea
              placeholder='Paste LP addresses and percentages (one per line, format: LPaddress,percentage)'
              className='h-32 w-full rounded-lg bg-neutral-900 px-3 py-2 font-mono text-sm text-neutral-50 focus:outline-none focus:ring-2 focus:ring-primary-500'
              onChange={handleTextareaChange}
            />
            <div className='text-sm text-neutral-400'>Format: LPaddress,percentage (one per line)</div>
          </div>
        </div>

        <div className='flex items-center space-x-2'>
          <div className='h-px flex-grow bg-neutral-700' />
          <span className='text-sm text-neutral-400'>OR add manually</span>
          <div className='h-px flex-grow bg-neutral-700' />
        </div>

        {votes.map((vote, index) => {
          const poolInfo = getPoolInfo(vote.address)
          return (
            <div key={index} className='flex items-center space-x-4'>
              <div className='flex flex-1 items-center space-x-3'>
                <input
                  type='text'
                  value={vote.address}
                  onChange={e => updateVote(index, 'address', e.target.value)}
                  placeholder='LP Contract Address'
                  className='flex-1 rounded-lg bg-neutral-900 px-3 py-2 text-neutral-50 focus:outline-none focus:ring-2 focus:ring-primary-500'
                />
                {poolInfo && (
                  <div className='whitespace-nowrap text-xs text-neutral-400'>
                    <span className='font-medium text-neutral-300'>{poolInfo.symbol}</span> - {poolInfo.title} •{' '}
                    {poolInfo.manager}
                  </div>
                )}
              </div>
              <input
                type='number'
                value={vote.percentage}
                onChange={e => updateVote(index, 'percentage', e.target.value)}
                placeholder='Percentage'
                min='0'
                max='100'
                step='0.01'
                className='w-32 rounded-lg bg-neutral-900 px-3 py-2 text-neutral-50 focus:outline-none focus:ring-2 focus:ring-primary-500'
              />
              <span className='text-sm text-neutral-400'>%</span>
              <button
                type='button'
                onClick={() => removeVote(index)}
                className='rounded-lg bg-error-600 px-4 py-2 text-buttonText hover:bg-error-700'
              >
                Remove
              </button>
            </div>
          )
        })}

        <div className='flex justify-between'>
          <button
            type='button'
            onClick={addEmptyVote}
            className='rounded-lg bg-success-600 px-4 py-2 text-buttonText hover:bg-success-700'
          >
            Add Vote
          </button>

          <button
            type='button'
            onClick={handleVote}
            disabled={!isVotingPowerAvailable || !hasValidVotes || !isPercentageValid || votePending}
            className='rounded-lg bg-primary-600 px-4 py-2 text-buttonText hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50'
          >
            {votePending ? 'Casting Votes...' : 'Cast Votes'}
          </button>
        </div>
      </div>

      {error && <div className='mt-4 text-sm text-error-500'>{error}</div>}

      {lastVoteTx && (
        <div className='mt-4 rounded-lg bg-neutral-800 p-4'>
          <h3 className='text-lg font-semibold text-neutral-50'>Last Vote Distribution</h3>
          <div className='mt-2 space-y-2'>
            {lastVoteTx.votes.map(({ address, percentage }, i) => {
              const poolInfo = getPoolInfo(address)
              return (
                <div key={i} className='space-y-1'>
                  <div className='flex items-center justify-between text-sm'>
                    <span className='text-neutral-200'>{percentage}%</span>
                    <span className='text-neutral-400'>
                      to {address.slice(0, 6)}...{address.slice(-4)}
                    </span>
                  </div>
                  {poolInfo && (
                    <div className='ml-2 text-xs text-neutral-500'>
                      {poolInfo.symbol} - {poolInfo.title}
                    </div>
                  )}
                </div>
              )
            })}
            <div className='text-xs text-neutral-500'>{new Date(lastVoteTx.timestamp).toLocaleString()}</div>
          </div>
        </div>
      )}
    </div>
  )
}
