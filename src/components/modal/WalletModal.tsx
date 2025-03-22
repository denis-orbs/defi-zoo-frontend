'use client'

import { usePrivy } from '@privy-io/react-auth'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { useAccount, useChainId, useConnect, useDisconnect, useSwitchChain } from 'wagmi'

import { PrimaryButton } from '@/components/buttons/Button'
import Modal, { ModalBody } from '@/components/modal'
import { getOrderedChains } from '@/config'
import { connectors as walletConnectors } from '@/lib/wallets'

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
  const { login, authenticated, user, logout } = usePrivy()
  const supportedChains = getOrderedChains()
  const [selectedConnectorId, setSelectedConnectorId] = useState<string | null>(null)

  // Determine if we're on the right chain
  // For Privy users (authenticated), we don't show wrong network errors since the embedded wallet
  // will adjust to the correct chain based on the dApp's configuration
  const isWrongNetwork = isConnected && !authenticated && !supportedChains.some(chain => chain.id === chainId)

  const handleConnect = (connector: any) => {
    setSelectedConnectorId(connector.id)
    connect({ connector: connector.connector })
  }

  const handlePrivyLogin = () => {
    login()
    closeModal()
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
        <ModalBody className=''>
          <div className='flex flex-col items-center gap-4'>
            <p className='text-neutral-100'>{t('Please switch to a supported network')}</p>
            <PrimaryButton onClick={handleSwitchChain}>{t('Switch Network')}</PrimaryButton>
          </div>
        </ModalBody>
      </Modal>
    )
  }

  // Display account management if connected with Privy or regular wallet
  if ((isConnected && address) || authenticated) {
    // Determine what to show as the connection source and details
    let connectionSource = 'Wallet'
    let connectionDetails = null

    if (authenticated) {
      connectionSource = 'Privy (Email/Social)'

      // Check if user has email
      if (user?.email) {
        connectionDetails = (
          <div className='mt-2 rounded bg-neutral-700 p-2'>
            <p className='text-sm text-neutral-300'>
              Email:{' '}
              {typeof user.email === 'object'
                ? user.email.address || JSON.stringify(user.email).replace(/["{}"]/g, '')
                : String(user.email)}
            </p>
          </div>
        )
      }
    }

    // Show wallet address if available
    const walletAddress = authenticated && user?.wallet?.address ? user.wallet.address : address

    return (
      <Modal
        isOpen={isOpen}
        closeModal={closeModal}
        title={t('Account')}
        zIndex={60}
        isIntl={false}
        background={undefined}
      >
        <ModalBody className=''>
          <div className='flex flex-col items-center gap-4'>
            <div className='w-full rounded-lg bg-neutral-800 p-4'>
              <p className='text-sm text-neutral-400'>{t('Connected with')}</p>
              <p className='font-medium text-neutral-100'>{connectionSource}</p>

              {/* Show email info if available */}
              {connectionDetails}

              {/* Show wallet address if available */}
              {walletAddress && (
                <div className='mt-2'>
                  <p className='text-sm text-neutral-400'>Wallet address:</p>
                  <p className='font-medium text-neutral-100'>{walletAddress}</p>
                </div>
              )}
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
      <ModalBody className=''>
        <div className='flex flex-col gap-4'>
          {error && (
            <div className='rounded-md bg-red-900/20 p-3 text-red-400'>
              {error.message || t('Error connecting wallet')}
            </div>
          )}

          {/* Privy Email/Social Login Button */}
          <button
            type='button'
            onClick={handlePrivyLogin}
            className='flex w-full items-center justify-between rounded-lg border border-neutral-700 p-4 transition-colors hover:bg-neutral-800'
          >
            <span className='flex items-center gap-3 font-medium text-neutral-100'>
              <Image src='/images/wallets/google.svg' alt='Email/Social' width={24} height={24} />
              Email/Social
            </span>
          </button>

          {walletConnectors.map(wallet => (
            <button
              key={wallet.id}
              type='button'
              onClick={() => handleConnect(wallet)}
              disabled={isPending && selectedConnectorId === wallet.id}
              className='flex w-full items-center justify-between rounded-lg border border-neutral-700 p-4 transition-colors hover:bg-neutral-800'
            >
              <span className='flex items-center gap-3 font-medium text-neutral-100'>
                {wallet.icon && <Image src={wallet.icon} alt={wallet.name} width={24} height={24} />}
                {wallet.name}
                {isPending && selectedConnectorId === wallet.id && ' (connecting...)'}
              </span>
            </button>
          ))}
        </div>
      </ModalBody>
    </Modal>
  )
}
