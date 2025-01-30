'use client'

import { useState } from 'react'
import { useAccount } from 'wagmi'

import { useProtocolTokens } from '@/state/assets/hooks'
import type { Asset, Token } from '@/state/assets/types'

import { BribeDistributor } from './components/BribeDistributor'
import { LoginForm } from './components/LoginForm'
import { TokenConverter } from './components/TokenConverter'

function assetToToken(asset: Asset): Token {
  return {
    address: asset.address,
    symbol: asset.symbol,
    decimals: asset.decimals,
    balance: asset.balance,
    name: asset.name,
    logoURI: asset.logoURI,
  }
}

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
        <TokenConverter
          protocolToken={assetToToken(protocolToken)}
          optionsToken={assetToToken(optionsToken)}
          bribeToken={assetToToken(bribeToken)}
        />
        <BribeDistributor bribeToken={assetToToken(bribeToken)} />
      </div>
    </div>
  )
}
