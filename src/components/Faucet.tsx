'use client'

import { useState } from 'react'
import { useAccount, useChainId } from 'wagmi'

import { PrimaryButton } from '@/components/buttons/Button'
import Spinner from '@/components/spinner'
import { injectiveEvmTestnet } from '@/config/chains'
import serviceUrls from '@/config/serviceUrls'
import { errorToast, successToast } from '@/lib/notify'
import { TxHash } from '@/types'

type FaucetResponse = {
  status: 'FUNDED' | 'ALREADY_FUNDED'
  txHash?: TxHash
}

export default function Faucet() {
  const { address } = useAccount()
  const chainId = useChainId()
  const [isLoading, setIsLoading] = useState(false)

  const isInjectiveTestnet = chainId === injectiveEvmTestnet.id

  const handleFaucetRequest = async () => {
    if (!address || !isInjectiveTestnet) return

    setIsLoading(true)
    try {
      const url = `${serviceUrls[injectiveEvmTestnet.id].backend}/web3/faucet/${address}`
      const response = await fetch(url)

      if (!response.ok) {
        throw new Error('Failed to request tokens from faucet')
      }

      const data: FaucetResponse = await response.json()

      if (data.status === 'FUNDED') {
        successToast('Faucet request successful', data.txHash, injectiveEvmTestnet.id)
      } else if (data.status === 'ALREADY_FUNDED') {
        errorToast('Already Funded', 'You already have testnet INJ tokens', null, true)
      }
    } catch (error) {
      console.error('Faucet request failed:', error)
      errorToast('Faucet Error', error instanceof Error ? error.message : 'Failed to request tokens')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <PrimaryButton onClick={handleFaucetRequest} disabled={!address || isLoading || !isInjectiveTestnet}>
      {isLoading ? <Spinner className='mr-2 h-4 w-4' /> : null}
      Get Testnet INJ
    </PrimaryButton>
  )
}
