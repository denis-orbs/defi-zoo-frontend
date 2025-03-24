'use client'

import { usePrivy } from '@privy-io/react-auth'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { useAccount, useChainId, useConnect, useDisconnect, useSwitchChain } from 'wagmi'

import { PrimaryButton } from '@/components/buttons/Button'
import Modal, { ModalBody } from '@/components/modal'
import WalletButtons from '@/components/wallet/WalletButtons'
import { getOrderedChains } from '@/config'

interface WalletModalProps {
  isOpen: boolean
  closeModal: () => void
}

export default function WalletModal({ isOpen, closeModal }: WalletModalProps) {
  const t = useTranslations()
  const { connect, isPending, error } = useConnect()
  const { disconnect } = useDisconnect()
  const { isConnected, address } = useAccount()
  const chainId = useChainId()
  const { switchChain } = useSwitchChain()
  const { login, authenticated, logout } = usePrivy()
  const supportedChains = getOrderedChains()
  const [selectedConnectorId, setSelectedConnectorId] = useState<string | null>(null)

  // Determine if we're on the right chain
  const isWrongNetwork = isConnected && !authenticated && !supportedChains.some(chain => chain.id === chainId)

  const handlePrivyLogin = () => {
    login()
    closeModal()
  }

  const handleConnect = (connector: any) => {
    setSelectedConnectorId(connector.id)

    // If this is the privy connector, use Privy login
    if (connector.id === 'privy') {
      handlePrivyLogin()
      return
    }

    connect({ connector: connector.connector })
  }

  const handleDisconnect = () => {
    if (authenticated) {
      logout()
    } else {
      disconnect()
    }
    closeModal()
  }

  const handleSwitchChain = () => {
    // Default to first chain in our supported chains
    if (supportedChains.length > 0) {
      switchChain({ chainId: supportedChains[0].id })
    }
  }

  // Display network switching UI if on wrong network
  if (isWrongNetwork) {
    return (
      <Modal
        isOpen={isOpen}
        closeModal={closeModal}
        title={t('Wrong Network')}
        zIndex={60}
        isIntl={false}
        background={undefined}
      >
        <ModalBody className='p-6'>
          <div className='flex flex-col items-center gap-4'>
            <p className='text-center text-sm text-neutral-100'>{t('Please switch to a supported network')}</p>
            <PrimaryButton onClick={handleSwitchChain} className='w-full'>
              {t('Switch Network')}
            </PrimaryButton>
          </div>
        </ModalBody>
      </Modal>
    )
  }

  // Display account management if connected with Privy or regular wallet
  if ((isConnected && address) || authenticated) {
    return (
      <Modal
        isOpen={isOpen}
        closeModal={closeModal}
        title={t('Account')}
        zIndex={60}
        isIntl={false}
        background={undefined}
      >
        <ModalBody className='p-6'>
          <div className='flex flex-col gap-4'>
            <div className='w-full overflow-hidden rounded-lg bg-neutral-800/50 p-4'>
              <p className='text-xs text-neutral-400'>{t('Connected with')}</p>
              <p className='mt-1 break-all font-medium text-neutral-100'>{address}</p>
            </div>
            <PrimaryButton onClick={handleDisconnect} className='w-full'>
              {t('Disconnect')}
            </PrimaryButton>
          </div>
        </ModalBody>
      </Modal>
    )
  }

  // Display wallet selection options
  return (
    <Modal
      isOpen={isOpen}
      closeModal={closeModal}
      title={t('Connect Wallet')}
      zIndex={60}
      isIntl={false}
      background={undefined}
    >
      <ModalBody className='p-6'>
        <div className='flex flex-col gap-4'>
          {error && (
            <div className='rounded-lg bg-error-500/10 p-4 text-sm text-error-500'>
              {error.message || t('Error connecting wallet')}
            </div>
          )}

          <WalletButtons
            onPrivyLogin={handlePrivyLogin}
            onConnectWallet={handleConnect}
            isPending={isPending}
            selectedConnectorId={selectedConnectorId}
          />
        </div>
      </ModalBody>
    </Modal>
  )
}
