'use client'

import { usePrivy } from '@privy-io/react-auth'
import { usePrivy } from '@privy-io/react-auth'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { useAccount, useChainId } from 'wagmi'

import WalletModal from '@/components/modal/WalletModal'
import { getOrderedChains } from '@/config'
import { AuthToken } from '@/constant'
import { useSignWallet } from '@/hooks/useSignWallet'
import { getFromLocalStorage } from '@/lib/helper'
import { formatAddress } from '@/lib/utils'

import { EmphasisButton, PrimaryButton, SecondaryButton } from './Button'

export default function ConnectButton({ className }) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const { address, isConnected } = useAccount()
  const chainId = useChainId()
  const { authenticated, user } = usePrivy()
  const { authenticated, user } = usePrivy()
  const supportedChains = getOrderedChains()
  const isWrongNetwork = isConnected && !authenticated && !supportedChains.some(chain => chain.id === chainId)
  const isWrongNetwork = isConnected && !authenticated && !supportedChains.some(chain => chain.id === chainId)
  const t = useTranslations()

  const { deleteToken } = useSignWallet()

  useEffect(() => {
    if (!isConnected && !address && !authenticated && getFromLocalStorage(AuthToken)) {
    if (!isConnected && !address && !authenticated && getFromLocalStorage(AuthToken)) {
      deleteToken()
    }
  }, [isConnected, address, authenticated, deleteToken])
  }, [isConnected, address, authenticated, deleteToken])

  const openModal = () => setIsModalOpen(true)
  const closeModal = () => setIsModalOpen(false)

  if (isWrongNetwork) {
    return (
      <>
        <SecondaryButton className={className} onClick={openModal}>
          {t('Wrong Network')}
        </SecondaryButton>
        <WalletModal isOpen={isModalOpen} closeModal={closeModal} />
      </>
    )
  }

  if (address) {
    return (
      <>
        <EmphasisButton className={className} onClick={openModal}>
          {formatAddress(address)}
        </EmphasisButton>
        <WalletModal isOpen={isModalOpen} closeModal={closeModal} />
      </>
    )
  }

  if (authenticated) {
    // Show wallet address for Privy users similar to MetaMask users
    const privyWalletAddress = user?.wallet?.address
    return (
      <>
        <PrimaryButton className={className} onClick={openModal}>
          {privyWalletAddress ? formatAddress(privyWalletAddress) : 'Signed In'}
        </PrimaryButton>
        <WalletModal isOpen={isModalOpen} closeModal={closeModal} />
      </>
    )
  }

  return (
    <>
      <PrimaryButton className={className} onClick={openModal}>
        {t('Connect Wallet')}
      </PrimaryButton>
      <WalletModal isOpen={isModalOpen} closeModal={closeModal} />
    </>
  )
}
