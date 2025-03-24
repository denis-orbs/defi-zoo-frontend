'use client'

import Image from 'next/image'
import { useTranslations } from 'next-intl'

import Spinner from '@/components/spinner'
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
    <div className='flex flex-col gap-3'>
      {/* Wallet Connectors */}
      {connectors.map(wallet => {
        if (wallet.id === 'privy') return null
        const isConnecting = isPending && selectedConnectorId === wallet.id

        return (
          <button
            key={wallet.id}
            type='button'
            onClick={() => onConnectWallet(wallet)}
            disabled={isPending && selectedConnectorId === wallet.id}
            className='group flex w-full items-center justify-between rounded-lg border border-neutral-700 bg-neutral-900/50 p-4 transition-all hover:border-primary-500/50 hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-50'
          >
            <span className='flex items-center gap-3'>
              <div className='flex h-10 w-10 items-center justify-center rounded-full bg-white/10 p-2'>
                {wallet.icon && (
                  <Image
                    src={wallet.icon}
                    alt={wallet.name}
                    width={24}
                    height={24}
                    className='h-full w-full object-contain'
                  />
                )}
              </div>
              <span className='font-medium text-neutral-100'>{wallet.name}</span>
            </span>
            {isConnecting && <Spinner className='h-4 w-4' />}
          </button>
        )
      })}

      {/* Privy Email/Social Login Button */}
      <button
        type='button'
        onClick={onPrivyLogin}
        className='group flex w-full items-center justify-between rounded-lg border border-neutral-700 bg-neutral-900/50 p-4 transition-all hover:border-primary-500/50 hover:bg-neutral-800'
      >
        <span className='flex items-center gap-3'>
          <div className='flex h-10 w-10 items-center justify-center rounded-full bg-white/10 p-2'>
            <Image
              src='/images/wallets/privy.svg'
              alt='Privy'
              width={24}
              height={24}
              className='h-full w-full object-contain'
            />
          </div>
          <span className='font-medium text-neutral-100'>Email</span>
        </span>
      </button>
    </div>
  )
}
