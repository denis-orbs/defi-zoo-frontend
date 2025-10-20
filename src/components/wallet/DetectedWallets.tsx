'use client'

import Image from 'next/image'
import { useTranslation } from 'react-i18next'
import { useConnect } from 'wagmi'

import Spinner from '@/components/spinner'

interface DetectedWalletsProps {
  onConnectWallet: (connector: any) => void
  isPending: boolean
  selectedConnectorId: string | null
}

export default function DetectedWallets({ onConnectWallet, isPending, selectedConnectorId }: DetectedWalletsProps) {
  const { t } = useTranslation()
  const { connectors } = useConnect()

  // Filter for detected wallets (typically those with isAuthorized() capability)
  const detectedWallets = connectors.filter(connector => connector.type === 'injected' && connector.name !== 'Injected')

  if (detectedWallets.length === 0) return null

  return (
    <div className='mb-4'>
      <p className='mx-5 mb-2 text-xs font-medium text-neutral-400'>{t('Detected Wallets')}</p>
      <div className='flex flex-col gap-2'>
        {detectedWallets.map(wallet => {
          const isConnecting = isPending && selectedConnectorId === wallet.id
          if (wallet.id === 'app.phantom') {
            return null
          }

          return (
            <button
              key={wallet.id}
              type='button'
              onClick={() => onConnectWallet({ id: wallet.id, name: wallet.name, connector: wallet })}
              disabled={isPending}
              className='group relative mx-auto flex w-[90%] items-start rounded-lg border border-neutral-700/50 bg-neutral-900/30 p-2 backdrop-blur-sm transition-all hover:border-primary-500/50 hover:bg-neutral-800/50 hover:shadow-lg hover:shadow-primary-500/10 disabled:cursor-not-allowed disabled:opacity-50'
            >
              <span className='flex items-start gap-3'>
                <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-neutral-800/50 p-2 transition-all group-hover:bg-neutral-700/50'>
                  {/* Default icon for detected wallets */}
                  <Image
                    src={wallet?.icon || '/images/wallets/browser.svg'}
                    alt={wallet.name}
                    width={24}
                    height={24}
                    className='h-full w-full object-contain'
                    onError={e => {
                      e.currentTarget.src = '/images/wallets/default.svg'
                    }}
                  />
                </div>
                <div className='flex flex-col items-start gap-0.5'>
                  <span className='font-medium text-neutral-50 transition-colors group-hover:text-primary-100'>
                    {wallet.name}
                  </span>
                  <span className='text-xs text-neutral-400'>{t('Detected in your browser')}</span>
                </div>
              </span>
              {isConnecting && <Spinner className='absolute right-2 top-1/2 h-4 w-4 -translate-y-1/2' />}
            </button>
          )
        })}
      </div>
    </div>
  )
}
