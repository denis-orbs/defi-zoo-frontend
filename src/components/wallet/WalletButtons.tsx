'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'

import { connectors } from '@/lib/wallet'

interface WalletButtonsProps {
  onPrivyLogin: () => void
  onConnectWallet: (connector: any) => void
  isPending: boolean
  selectedConnectorId: string | null
}

export default function WalletButtons({
  onPrivyLogin,
  onConnectWallet,
  isPending,
  selectedConnectorId,
}: WalletButtonsProps) {
  const _t = useTranslations()

  return (
    <div className='flex flex-col gap-4'>
      {/* Privy Email/Social Login Button */}
      <button
        type='button'
        onClick={onPrivyLogin}
        className='flex w-full items-center justify-between rounded-lg border border-neutral-700 p-4 transition-colors hover:bg-neutral-800'
      >
        <span className='flex items-center gap-3 font-medium text-neutral-100'>
          <Image src='/images/wallets/social.svg' alt='Social' width={24} height={24} />
          Email/Social
        </span>
      </button>

      {/* Wallet Connectors */}
      {connectors.map(wallet => {
        if (wallet.id === 'privy') return null
        return (
          <button
            key={wallet.id}
            type='button'
            onClick={() => onConnectWallet(wallet)}
            disabled={isPending && selectedConnectorId === wallet.id}
            className='flex w-full items-center justify-between rounded-lg border border-neutral-700 p-4 transition-colors hover:bg-neutral-800'
          >
            <span className='flex items-center gap-3 font-medium text-neutral-100'>
              {wallet.icon && <Image src={wallet.icon} alt={wallet.name} width={24} height={24} />}
              {wallet.name}
              {isPending && selectedConnectorId === wallet.id && ' (connecting...)'}
            </span>
          </button>
        )
      })}
    </div>
  )
}
