import Image from 'next/image'
import { useEffect, useState } from 'react'

import { EmphasisButton } from '@/components/buttons/Button'
import { Paragraph, TextHeading } from '@/components/typography'
import { formatAmount } from '@/lib/utils'
import { Pool } from '@/state/pools'

import AddGamma from './AddGamma'
import RemoveLiquidityForm from './RemoveLiquidityForm'
import StakeLPForm from './StakeLPForm'

interface StrategyRendererProps {
  pool: Pool
  onAmountsChange?: (amounts: { token0: string; token1: string }) => void
}

export default function StrategyRenderer({ pool, onAmountsChange }: StrategyRendererProps) {
  const [token0Amount, setToken0Amount] = useState<string>('')
  const [token1Amount, setToken1Amount] = useState<string>('')
  const [activeTab, setActiveTab] = useState<'add' | 'manage'>('add')
  const [manageAction, setManageAction] = useState<'view' | 'stake' | 'remove'>('view')
  const hasPosition = pool.account && pool.account.lpBalance?.gt(0)

  // Notify parent component when amounts change
  useEffect(() => {
    if (onAmountsChange && token0Amount && token1Amount) {
      onAmountsChange({
        token0: token0Amount,
        token1: token1Amount,
      })
    }
  }, [token0Amount, token1Amount, onAmountsChange])

  // Reset manage action when tab changes
  useEffect(() => {
    if (activeTab !== 'manage') {
      setManageAction('view')
    }
  }, [activeTab])

  // Render tab selector
  const renderTabs = () => (
    <div className='mb-4 flex overflow-hidden rounded-lg border border-neutral-800'>
      <button
        type='button'
        className={`flex-1 px-4 py-2 text-center ${
          activeTab === 'add' ? 'bg-neutral-800 text-white' : 'bg-neutral-900 text-neutral-400'
        }`}
        onClick={() => setActiveTab('add')}
      >
        Add Liquidity
      </button>
      <button
        type='button'
        className={`flex-1 px-4 py-2 text-center ${
          activeTab === 'manage' ? 'bg-neutral-800 text-white' : 'bg-neutral-900 text-neutral-400'
        } ${!hasPosition ? 'cursor-not-allowed opacity-50' : ''}`}
        onClick={() => hasPosition && setActiveTab('manage')}
        disabled={!hasPosition}
      >
        Manage Position {hasPosition && '(1)'}
      </button>
    </div>
  )

  // Render user's existing position
  const renderUserPosition = () => {
    if (!hasPosition) {
      return (
        <div className='flex flex-col gap-2 rounded-lg border border-neutral-800 bg-neutral-900 p-4'>
          <TextHeading className='mb-2 text-lg'>No Position Found</TextHeading>
          <Paragraph className='text-sm text-neutral-300'>
            You don't have any LP tokens for this pool yet. Add liquidity to get started.
          </Paragraph>
        </div>
      )
    }

    // If we're in stake or remove mode, show the appropriate form
    if (manageAction === 'stake') {
      return <StakeLPForm pool={pool} onCancel={() => setManageAction('view')} />
    }

    if (manageAction === 'remove') {
      return <RemoveLiquidityForm pool={pool} onCancel={() => setManageAction('view')} />
    }

    // Default view - show position info and action buttons
    return (
      <div className='rounded-lg border border-neutral-800 bg-neutral-900 p-4'>
        <div className='mb-4 flex items-center gap-3'>
          <div className='flex -space-x-2'>
            <Image
              src={pool.token0.logoURI}
              alt={pool.token0.symbol}
              className='h-8 w-8 rounded-full border-2 border-neutral-900'
              width={32}
              height={32}
            />
            <Image
              src={pool.token1.logoURI}
              alt={pool.token1.symbol}
              className='h-8 w-8 rounded-full border-2 border-neutral-900'
              width={32}
              height={32}
            />
          </div>
          <TextHeading className='text-lg'>
            {pool.token0.symbol}/{pool.token1.symbol}
          </TextHeading>
        </div>

        <div className='flex items-center justify-between'>
          <Paragraph className='font-medium'>Unstaked LP Balance</Paragraph>
          <Paragraph>{formatAmount(pool.account.lpBalance)} LP</Paragraph>
        </div>

        <div className='mt-4 flex gap-2'>
          <EmphasisButton onClick={() => setManageAction('stake')} className='w-full flex-1'>
            Stake LP
          </EmphasisButton>
          <EmphasisButton onClick={() => setManageAction('remove')} className='w-full flex-1'>
            Remove Liquidity
          </EmphasisButton>
        </div>
      </div>
    )
  }

  // Determine which content to render based on active tab
  const renderContent = () => {
    if (activeTab === 'manage') {
      return renderUserPosition()
    }

    // Add liquidity tab content
    if (pool?.type?.includes('Gamma') || pool?.title?.includes('Gamma')) {
      return (
        <AddGamma
          pool={pool}
          token0Amount={token0Amount}
          token1Amount={token1Amount}
          setToken0Amount={setToken0Amount}
          setToken1Amount={setToken1Amount}
        />
      )
    }

    // Default case for unsupported strategies
    return (
      <div className='rounded-lg border border-neutral-800 bg-neutral-900 p-4'>
        <TextHeading className='mb-2 text-lg'>Strategy Not Implemented</TextHeading>
        <Paragraph className='text-sm text-neutral-300'>
          The UI for this strategy type ({pool?.title || pool?.type}) is not yet implemented.
        </Paragraph>
      </div>
    )
  }

  return (
    <>
      {renderTabs()}
      {renderContent()}
    </>
  )
}
