'use client'

import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { useAccount, useChainId, useConnect, useDisconnect, useSwitchChain } from 'wagmi'

import { PrimaryButton } from '@/components/buttons/Button'
import Modal, { ModalBody } from '@/components/modal'
import Toggle from '@/components/toggle'
import DetectedWallets from '@/components/wallet/DetectedWallets'
import WalletButtons from '@/components/wallet/WalletButtons'
import { getOrderedChains } from '@/config'
import { useSignWallet } from '@/hooks/useSignWallet'
import { useInfiniteApprovals } from '@/stateV1/settings/hooks'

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
  const { deleteToken } = useSignWallet()
  const { infiniteApprovals, toggleInfiniteApprovalsSettings } = useInfiniteApprovals()
  const supportedChains = getOrderedChains()
  const [selectedConnectorId, setSelectedConnectorId] = useState<string | null>(null)

  const isWrongNetwork = isConnected && !supportedChains.some(chain => chain.id === chainId)

  const account = address

  const handleConnect = (connector: any) => {
    setSelectedConnectorId(connector.id)

    connect({ connector: connector.connector })
    try {
      window.gtag('event', 'wallet_connected', {
        userAppWalletId: `acc-${account}`,
        onChainId: account.substring(2),
      })
      window.gtag('set', 'user_id', account.substring(2))
      window.gtag('set', 'user_properties', {
        onChainId: account.substring(2),
      })
    } catch (e) {
      console.error('Error tracking wallet connection:', e)
    }
    closeModal()
  }

  const handleDisconnect = async () => {
    disconnect()
    deleteToken()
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

  // Display account management if connected
  if (isConnected && account) {
    return (
      <Modal
        isOpen={isOpen}
        closeModal={closeModal}
        title={t('Account')}
        zIndex={60}
        width={400}
        isIntl={false}
        background={undefined}
      >
        <ModalBody className='p-2'>
          <div className='flex flex-col gap-4'>
            {/* Account Section */}
            <div className='flex flex-col gap-1 rounded-lg border border-neutral-700/50 bg-neutral-900/30 p-2 backdrop-blur-sm'>
              <p className='text-xs font-medium text-neutral-400'>{t('Connected with')}</p>
              <div className='flex items-center justify-between'>
                <p className='font-medium text-neutral-100'>{`${account?.slice(0, 6)}...${account?.slice(-4)}`}</p>
                <button
                  onClick={() => navigator.clipboard.writeText(account || '')}
                  type='button'
                  className='rounded-md bg-neutral-800/50 px-2 py-0.5 text-xs font-medium text-neutral-400 transition-all hover:bg-neutral-700/50 hover:text-neutral-200 active:scale-95'
                >
                  {t('Copy')}
                </button>
              </div>
            </div>

            {/* Settings Section */}
            <div className='flex flex-col gap-3 rounded-lg border border-neutral-700/50 bg-neutral-900/30 p-2 backdrop-blur-sm'>
              <p className='text-sm font-medium text-neutral-100'>{t('Settings')}</p>

              {/* Infinite Approvals Toggle */}
              <div className='flex flex-col gap-1'>
                <div className='flex w-full items-center justify-between'>
                  <p className='text-sm font-medium text-neutral-100'>{t('Infinite Approvals')}</p>
                  <Toggle
                    checked={infiniteApprovals}
                    onChange={toggleInfiniteApprovalsSettings}
                    className=''
                    toggleId='infinite-approvals-toggle'
                    label=''
                  />
                </div>
                <p className='text-xs text-neutral-400'>
                  {t('Allow infinite token approvals to save gas and time. Lower security but more convenient.')}
                </p>
              </div>
            </div>

            <button
              onClick={handleDisconnect}
              type='button'
              className='group relative flex w-full items-center justify-center rounded-lg bg-primary-500 p-2 font-medium text-buttonText transition-all hover:bg-primary-400 active:scale-[0.98]'
            >
              {t('Disconnect')}
            </button>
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
      width={400}
      isIntl={false}
      background={undefined}
    >
      <ModalBody className='px-0 lg:px-0'>
        <div className='flex max-h-[400px] w-full flex-col gap-2 overflow-y-auto'>
          {error && (
            <div className='mx-5 rounded-lg bg-error-500/10 p-2 text-sm text-error-500'>
              {error.message || t('Error connecting wallet')}
            </div>
          )}
          <DetectedWallets
            onConnectWallet={handleConnect}
            isPending={isPending}
            selectedConnectorId={selectedConnectorId}
          />
          <WalletButtons
            onConnectWallet={handleConnect}
            isPending={isPending}
            selectedConnectorId={selectedConnectorId}
          />
        </div>
      </ModalBody>
    </Modal>
  )
}
