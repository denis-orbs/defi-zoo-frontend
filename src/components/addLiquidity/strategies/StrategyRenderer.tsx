import { useEffect, useState } from 'react'

import { Paragraph, TextHeading } from '@/components/typography'
import { Pool } from '@/state/pools'

import AddGamma from './AddGamma'

interface StrategyRendererProps {
  pool: Pool
  onAmountsChange?: (amounts: { token0: string; token1: string }) => void
}

export default function StrategyRenderer({ pool, onAmountsChange }: StrategyRendererProps) {
  const [token0Amount, setToken0Amount] = useState<string>('')
  const [token1Amount, setToken1Amount] = useState<string>('')

  // Notify parent component when amounts change
  useEffect(() => {
    if (onAmountsChange && token0Amount && token1Amount) {
      onAmountsChange({
        token0: token0Amount,
        token1: token1Amount,
      })
    }
  }, [token0Amount, token1Amount, onAmountsChange])

  // Determine which strategy component to render based on pool type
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
