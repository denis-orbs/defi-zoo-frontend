'use client'

import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAccount, useChainId } from 'wagmi'

import WalletModal from '@/components/modal/WalletModal'
import { getOrderedChains } from '@/config'
import { useSignWallet } from '@/hooks/useSignWallet'
import { cn, formatAddress } from '@/lib/utils'

import { EmphasisButton, PrimaryButton, SecondaryButton } from './Button'

export default function ConnectButton({ className }) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const { address, isConnected } = useAccount()
  const chainId = useChainId()
  const { deleteToken } = useSignWallet()
  const supportedChains = getOrderedChains()

  const isWrongNetwork = isConnected && !supportedChains.some(chain => chain.id === chainId)

  useEffect(() => {
    if (!isConnected || !address) {
      deleteToken()
    }
  }, [isConnected, address, deleteToken])

  const isFullyConnected = isConnected && address

  const { t } = useTranslation()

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

  if (isFullyConnected) {
    const displayAddress = address
    return (
      <>
        <EmphasisButton className={cn(className, 'smart-bg')} onClick={openModal}>
          {formatAddress(displayAddress)}
        </EmphasisButton>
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
