'use client'

import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { formatUnits, maxUint256, parseUnits } from 'viem'
import { useAccount, useChainId } from 'wagmi'

import { useApproveToken, useCheckTokenAllowance, useProtocolTokens } from '@/state/assets/hooks'
import { writeAndWatchContract } from '@/state/transactions'

// This is a simple password hash to fake people out, not real security
const ADMIN_PASSWORD_HASH = '57aaa22f5106e0367a2a39463b738d1fad646e961f6759b17ce98f2bb751f44d'

async function hashPassword(password) {
  const encoder = new TextEncoder()
  const data = encoder.encode(password)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(byte => byte.toString(16).padStart(2, '0')).join('')
}

export default function AdminPage() {
  const queryClient = useQueryClient()
  const { address: userAddress, isConnected } = useAccount()
  const { protocolToken, optionsToken, bribeToken, isLoading } = useProtocolTokens()
  const [mintAmount, setMintAmount] = useState('')
  const [txStatus, setTxStatus] = useState({})
  const [password, setPassword] = useState('')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [error, setError] = useState('')
  const chainId = useChainId()

  // Approval hooks for both steps
  const { mutateAsync: approveProtocol } = useApproveToken()
  const { data: isProtocolApproved, isLoading: isCheckingProtocolAllowance } = useCheckTokenAllowance({
    tokenAddress: protocolToken?.address,
    spender: optionsToken?.address,
    amount: maxUint256.toString(),
  })

  const { mutateAsync: approveOptions } = useApproveToken()
  const { data: isOptionsApproved, isLoading: isCheckingOptionsAllowance } = useCheckTokenAllowance({
    tokenAddress: optionsToken?.address,
    spender: bribeToken?.address,
    amount: maxUint256.toString(),
  })

  const steps = [
    {
      id: 'protocol_approve',
      title: 'Approve Protocol',
      description: 'Approve Protocol tokens',
      condition: () => !isProtocolApproved,
    },
    {
      id: 'protocol_convert',
      title: 'Protocol → Options',
      description: 'Convert Protocol to Options tokens',
    },
    {
      id: 'options_approve',
      title: 'Approve Options',
      description: 'Approve Options tokens',
      condition: () => !isOptionsApproved,
    },
    {
      id: 'options_convert',
      title: 'Options → Bribe',
      description: 'Convert Options to Bribe tokens',
    },
  ]

  const handlePasswordSubmit = async e => {
    e.preventDefault()
    const hashedPassword = await hashPassword(password)
    if (hashedPassword === ADMIN_PASSWORD_HASH) {
      setIsAuthenticated(true)
      setError('')
    } else {
      setError('Invalid password')
    }
  }

  const handleMint = async () => {
    if (!chainId || !protocolToken || !optionsToken || !bribeToken || !userAddress) return

    const refreshBalances = async () => {
      await Promise.all([
        queryClient.invalidateQueries(['userBalances']),
        queryClient.invalidateQueries(['assets']),
        queryClient.invalidateQueries(['protocolToken']),
        queryClient.invalidateQueries(['optionsToken']),
        queryClient.invalidateQueries(['bribeToken']),
        queryClient.invalidateQueries(['checkTokenAllowance']),
      ])
    }

    try {
      const amount = parseUnits(mintAmount, protocolToken.decimals)

      // Step 1: Protocol Approval (if needed)
      if (!isProtocolApproved) {
        setTxStatus({ protocol_approve: 'pending' })
        try {
          await approveProtocol({
            tokenAddress: protocolToken.address,
            spender: optionsToken.address,
            amount: maxUint256.toString(),
            symbol: protocolToken.symbol,
          })
          await refreshBalances()
          setTxStatus(prev => ({ ...prev, protocol_approve: 'success' }))
        } catch (err) {
          setTxStatus({})
          throw err
        }
      }

      // Step 2: Protocol -> Options
      setTxStatus(prev => ({ ...prev, protocol_convert: 'pending' }))
      try {
        const receipt = await writeAndWatchContract({
          address: optionsToken.address,
          abi: [
            {
              inputs: [
                { name: '_to', type: 'address' },
                { name: '_amount', type: 'uint256' },
              ],
              name: 'mint',
              outputs: [],
              stateMutability: 'nonpayable',
              type: 'function',
            },
          ],
          functionName: 'mint',
          args: [userAddress.toLowerCase(), amount],
          title: `Convert to ${optionsToken.symbol}`,
          description: `Converting ${mintAmount} ${protocolToken.symbol} to ${optionsToken.symbol}`,
        })

        if (receipt.status === 'success') {
          await refreshBalances()
          setTxStatus(prev => ({ ...prev, protocol_convert: 'success' }))
        } else {
          setTxStatus({})
          throw new Error('Transaction failed')
        }
      } catch (err) {
        setTxStatus({})
        throw err
      }

      // Step 3: Options Approval (if needed)
      if (!isOptionsApproved) {
        setTxStatus(prev => ({ ...prev, options_approve: 'pending' }))
        try {
          await approveOptions({
            tokenAddress: optionsToken.address,
            spender: bribeToken.address,
            amount: maxUint256.toString(),
            symbol: optionsToken.symbol,
          })
          await refreshBalances()
          setTxStatus(prev => ({ ...prev, options_approve: 'success' }))
        } catch (err) {
          setTxStatus({})
          throw err
        }
      }

      // Step 4: Options -> Bribe
      setTxStatus(prev => ({ ...prev, options_convert: 'pending' }))
      try {
        const receipt = await writeAndWatchContract({
          address: bribeToken.address,
          abi: [
            {
              inputs: [
                { name: '_to', type: 'address' },
                { name: '_amount', type: 'uint256' },
              ],
              name: 'mint',
              outputs: [],
              stateMutability: 'nonpayable',
              type: 'function',
            },
          ],
          functionName: 'mint',
          args: [userAddress.toLowerCase(), amount],
          title: `Convert to ${bribeToken.symbol}`,
          description: `Converting ${mintAmount} ${optionsToken.symbol} to ${bribeToken.symbol}`,
        })

        if (receipt.status === 'success') {
          await refreshBalances()
          setTxStatus(prev => ({ ...prev, options_convert: 'success' }))
          setMintAmount('')
        } else {
          setTxStatus({})
          throw new Error('Transaction failed')
        }
      } catch (err) {
        setTxStatus({})
        throw err
      }
    } catch (err) {
      console.error('Mint error:', err)
      setTxStatus({}) // Reset all statuses on any error
      throw err
    }
  }

  if (!isConnected) {
    return (
      <div className='flex min-h-screen items-center justify-center'>
        <h1 className='text-xl'>Please connect your wallet to view admin panel</h1>
      </div>
    )
  }

  if (!isAuthenticated) {
    return (
      <div className='flex min-h-screen items-center justify-center'>
        <form onSubmit={handlePasswordSubmit} className='w-full max-w-md space-y-4'>
          <h1 className='mb-8 text-center text-3xl font-bold'>Admin Access</h1>
          <div className='space-y-2'>
            <input
              type='password'
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder='Enter admin password'
              className='w-full rounded-lg bg-gray-900 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500'
            />
            {error && <p className='text-sm text-red-500'>{error}</p>}
          </div>
          <button type='submit' className='w-full rounded-lg bg-blue-600 px-4 py-2 hover:bg-blue-700'>
            Access Admin Panel
          </button>
        </form>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className='flex min-h-screen items-center justify-center'>
        <h1 className='text-xl'>Loading token balances...</h1>
      </div>
    )
  }

  return (
    <div className='container mx-auto px-4 py-8'>
      <h1 className='mb-8 text-3xl font-bold'>Admin Panel</h1>

      <div className='space-y-4'>
        <div className='rounded-lg bg-gray-800 p-6'>
          <h2 className='mb-4 text-xl'>Protocol → Bribe Conversion</h2>

          {/* Stepper */}
          <div className='mb-6 flex items-center justify-center'>
            {steps
              .filter(step => !step.condition || step.condition())
              .map((step, index, filteredSteps) => (
                <div key={step.id} className='flex items-center'>
                  <div
                    className={`flex flex-col items-center ${
                      txStatus[step.id] === 'success'
                        ? 'text-green-500'
                        : txStatus[step.id] === 'pending'
                          ? 'text-blue-500'
                          : txStatus[step.id] === 'failed'
                            ? 'text-red-500'
                            : 'text-gray-500'
                    }`}
                  >
                    <div
                      className={`flex h-8 w-8 items-center justify-center rounded-full border-2 ${
                        txStatus[step.id] === 'success'
                          ? 'border-green-500 bg-green-500'
                          : txStatus[step.id] === 'pending'
                            ? 'border-blue-500 bg-blue-500'
                            : txStatus[step.id] === 'failed'
                              ? 'border-red-500 bg-red-500'
                              : 'border-gray-500'
                      }`}
                    >
                      {txStatus[step.id] === 'success' ? '✓' : index + 1}
                    </div>
                    <span className='mt-2 text-sm'>{step.title}</span>
                  </div>
                  {index < filteredSteps.length - 1 && <div className='mx-4 h-0.5 w-16 bg-gray-500' />}
                </div>
              ))}
          </div>

          <div className='space-y-4'>
            <div className='flex items-center space-x-4'>
              <input
                type='number'
                value={mintAmount}
                onChange={e => setMintAmount(e.target.value)}
                placeholder='Amount to convert'
                className='flex-1 rounded-lg bg-gray-900 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500'
              />
              <button
                type='button'
                onClick={handleMint}
                disabled={
                  !mintAmount ||
                  mintAmount === '0' ||
                  isCheckingProtocolAllowance ||
                  isCheckingOptionsAllowance ||
                  Object.values(txStatus).some(status => status === 'pending') ||
                  (protocolToken?.balance && parseUnits(mintAmount, protocolToken.decimals) > protocolToken.balance)
                }
                className='rounded-lg bg-blue-600 px-4 py-2 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50'
              >
                {Object.values(txStatus).some(status => status === 'pending')
                  ? 'Converting...'
                  : 'Convert Protocol to Bribe'}
              </button>
            </div>
            <div className='space-y-2 text-sm text-gray-400'>
              {protocolToken && (
                <div>
                  Protocol Balance: {formatUnits(protocolToken.balance || 0n, protocolToken.decimals)}{' '}
                  {protocolToken.symbol}
                </div>
              )}
              {optionsToken && (
                <div>
                  Options Balance: {formatUnits(optionsToken.balance || 0n, optionsToken.decimals)}{' '}
                  {optionsToken.symbol}
                </div>
              )}
              {bribeToken && (
                <div>
                  Bribe Balance: {formatUnits(bribeToken.balance || 0n, bribeToken.decimals)} {bribeToken.symbol}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
