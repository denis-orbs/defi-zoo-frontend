'use client'

import { useAccount } from 'wagmi'

import ConnectButton from '@/components/buttons/ConnectButton'
import { useCrowdsale } from '@/state/crowdsale'
import { Crowdsale } from '@/state/crowdsale/types'

import { IdoActionsComponent } from './IdoActionsComponent'
import { IdoFinanceComponent } from './IdoFinanceComponent'
import { IdoHeaderComponent } from './IdoHeaderComponent'

interface ClientIdoWrapperProps {
  initialData?: Crowdsale
}

export function ClientIdoWrapper({ initialData }: ClientIdoWrapperProps) {
  const { data: crowdsale } = useCrowdsale({ initialData })
  const { isConnected } = useAccount()

  // Get token symbol for display
  const tokenSymbol = crowdsale?.offeringToken?.symbol || 'Token'

  return (
    <div className='overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900'>
      {/* Main content */}
      <IdoHeaderComponent crowdsale={crowdsale} />

      <div className='px-2 pb-4 md:px-6'>
        <IdoFinanceComponent crowdsale={crowdsale} />

        {/* Connect wallet or actions */}
        {!isConnected ? (
          <div className='mt-6'>
            <ConnectButton className='w-full py-3 font-bold' />
          </div>
        ) : (
          <IdoActionsComponent crowdsale={crowdsale} />
        )}

        {/* Info section */}
        <div className='mt-8 flex items-center justify-center gap-2 text-sm text-neutral-400'>
          <span>What are the benefits of ve{tokenSymbol}?</span>
          <div className='flex h-5 w-5 items-center justify-center rounded-full bg-primary-500 text-xs text-buttonText'>
            ?
          </div>
        </div>
      </div>
    </div>
  )
}
