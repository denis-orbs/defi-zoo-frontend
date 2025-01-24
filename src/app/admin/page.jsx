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
  const [fromToken, setFromToken] = useState('protocol')
  const [password, setPassword] = useState('')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [error, setError] = useState('')
  const chainId = useChainId()

  const activeFromToken = fromToken === 'protocol' ? protocolToken : optionsToken
  const activeToToken = fromToken === 'protocol' ? optionsToken : bribeToken

  // Approval hooks
  const { mutateAsync: approve } = useApproveToken()
  const { data: isApproved, isLoading: isCheckingAllowance } = useCheckTokenAllowance({
    tokenAddress: activeFromToken?.address,
    spender: activeToToken?.address,
    amount: maxUint256.toString(),
  })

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
    if (!chainId || !activeFromToken || !activeToToken || !userAddress) return

    try {
      if (!isApproved) {
        await approve({
          tokenAddress: activeFromToken.address,
          spender: activeToToken.address,
          amount: maxUint256.toString(),
          symbol: activeFromToken.symbol,
        })
        // Invalidate allowance check after approval
        await queryClient.invalidateQueries(['checkTokenAllowance'])
      }

      const amount = parseUnits(mintAmount, activeFromToken.decimals)

      await writeAndWatchContract({
        address: activeToToken.address,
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
        title: `Mint ${activeToToken.symbol}`,
        description: `Minting ${mintAmount} ${activeToToken.symbol}`,
        onSuccess: async () => {
          // Invalidate all relevant queries
          await Promise.all([
            queryClient.invalidateQueries(['userBalances']),
            queryClient.invalidateQueries(['assets']),
            queryClient.invalidateQueries(['protocolToken']),
            queryClient.invalidateQueries(['optionsToken']),
            queryClient.invalidateQueries(['bribeToken']),
            queryClient.invalidateQueries(['checkTokenAllowance']),
          ])
          setMintAmount('')
        },
      })
    } catch (err) {
      console.error('Mint error:', err)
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

  const buttonText = isCheckingAllowance ? 'Checking Approval...' : isApproved ? 'Mint' : 'Approve & Mint'

  return (
    <div className='container mx-auto px-4 py-8'>
      <h1 className='mb-8 text-3xl font-bold'>Admin Panel</h1>

      <div className='space-y-4'>
        {/* Mint Section */}
        <div className='rounded-lg bg-gray-800 p-6'>
          <h2 className='mb-4 text-xl'>Token Minting</h2>
          <div className='space-y-4'>
            <div className='flex items-center space-x-4'>
              <select
                value={fromToken}
                onChange={e => setFromToken(e.target.value)}
                className='rounded-lg bg-gray-900 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500'
              >
                <option value='protocol'>Protocol → Options</option>
                <option value='options'>Options → Bribe</option>
              </select>
              <input
                type='number'
                value={mintAmount}
                onChange={e => setMintAmount(e.target.value)}
                placeholder='Amount to mint'
                className='flex-1 rounded-lg bg-gray-900 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500'
              />
              <button
                type='button'
                onClick={handleMint}
                disabled={
                  !mintAmount ||
                  mintAmount === '0' ||
                  isCheckingAllowance ||
                  (activeFromToken?.balance &&
                    parseUnits(mintAmount, activeFromToken.decimals) > activeFromToken.balance)
                }
                className='rounded-lg bg-blue-600 px-4 py-2 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50'
              >
                {buttonText}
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
