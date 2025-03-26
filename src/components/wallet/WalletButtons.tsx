'use client'

import Image from 'next/image'

import Spinner from '@/components/spinner'
import { connectors } from '@/lib/wallet'

interface WalletButtonsProps {
  onConnectWallet: (connector: any) => void
  isPending: boolean
  selectedConnectorId: string | null
}

export default function WalletButtons({ onConnectWallet, isPending, selectedConnectorId }: WalletButtonsProps) {
  return (
    <div className='flex flex-col gap-2'>
      <p className='mx-5 mb-0 text-xs font-medium text-neutral-400'>Popular Wallets</p>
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
            className='group relative mx-auto flex w-[90%] items-start rounded-lg border border-neutral-700/50 bg-neutral-900/30 p-2 backdrop-blur-sm transition-all hover:border-primary-500/50 hover:bg-neutral-800/50 hover:shadow-lg hover:shadow-primary-500/10 disabled:cursor-not-allowed disabled:opacity-50'
          >
            <span className='flex items-start gap-3'>
              <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-neutral-800/50 p-2 transition-all group-hover:bg-neutral-700/50'>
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
              <div className='flex flex-col items-start gap-0.5'>
                <span className='font-medium text-neutral-50 transition-colors group-hover:text-primary-100'>
                  {wallet.name}
                </span>
                <span className='text-xs text-neutral-400'>{wallet.description || 'Connect with wallet'}</span>
              </div>
            </span>
            {isConnecting && <Spinner className='absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2' />}
          </button>
        )
      })}

      {/* Privy Email/Social Login Button */}
      {/* <button
        type='button'
        onClick={onPrivyLogin}
        className='group relative mx-auto flex w-[90%] items-start rounded-lg border border-neutral-700/50 bg-neutral-900/30 p-2 backdrop-blur-sm transition-all hover:border-primary-500/50 hover:bg-neutral-800/50 hover:shadow-lg hover:shadow-primary-500/10'
      >
        <span className='flex items-start gap-3'>
          <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-neutral-800/50 p-2 transition-all group-hover:bg-neutral-700/50'>
            <Image
              src='/images/wallets/privy.svg'
              alt='Privy'
              width={24}
              height={24}
              className='h-full w-full object-contain'
            />
          </div>
          <div className='flex flex-col items-start gap-0.5'>
            <span className='font-medium text-neutral-50 transition-colors group-hover:text-primary-100'>Email</span>
            <span className='text-xs text-neutral-400'>Connect with email</span>
          </div>
        </span>
      </button> */}
    </div>
  )
}
