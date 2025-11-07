'use client'

import { useState } from 'react'
import { useAccount } from 'wagmi'

import { useProtocolTokens } from '@/state/assets/hooks'

import { BatchVoter } from './BatchVoter'
import { BribeDistributor } from './BribeDistributor'
import { LoginForm } from './LoginForm'
import { TokenConverter } from './TokenConverter'
import { VoteOptimizer } from './VoteOptimizer'

export default function AdminPage() {
  const { isConnected } = useAccount()
  const { protocolToken, optionsToken, bribeToken, isLoading } = useProtocolTokens()
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  if (!isConnected) {
    return (
      <div className='flex min-h-screen items-center justify-center'>
        <h1 className='text-xl'>Please connect your wallet to view admin panel</h1>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <LoginForm onAuthenticated={() => setIsAuthenticated(true)} />
  }

  if (isLoading || !protocolToken || !optionsToken || !bribeToken) {
    return (
      <div className='flex min-h-screen items-center justify-center'>
        <h1 className='text-xl'>Loading token balances...</h1>
      </div>
    )
  }

  return (
    <div className='container mx-auto px-4 py-8'>
      <h1 className='mb-8 text-3xl font-bold'>Admin Panel</h1>

      <div className='space-y-8'>
        <TokenConverter protocolToken={protocolToken} optionsToken={optionsToken} bribeToken={bribeToken} />
        <BribeDistributor />
        <BatchVoter />
        <VoteOptimizer />
      </div>
    </div>
  )
}
