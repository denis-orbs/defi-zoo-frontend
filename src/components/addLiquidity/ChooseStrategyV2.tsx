import { useEffect, useMemo, useState } from 'react'

import StrategyRenderer from '@/components/addLiquidity/strategies/StrategyRenderer'
import { Pair } from '@/state/pairs'

interface ChooseStrategyV2Props {
  pair: Pair
}

export default function ChooseStrategyV2({ pair }: ChooseStrategyV2Props) {
  const [selectedStrategy, setSelectedStrategy] = useState<string | null>(null)

  // Get the first subpool as default if none selected
  const defaultPool = pair?.subpools?.[0]

  // Get all available strategies from the pair's subpools
  const availableStrategies = useMemo(() => {
    if (!pair?.subpools?.length) return []

    return pair.subpools.map(pool => ({
      id: pool.address,
      type: pool.type,
      title: pool.title,
      pool,
    }))
  }, [pair])

  // Select first strategy by default
  useEffect(() => {
    if (availableStrategies.length > 0 && !selectedStrategy) {
      setSelectedStrategy(availableStrategies[0].id)
    }
  }, [availableStrategies, selectedStrategy])

  // Get the currently selected pool
  const selectedPool = useMemo(() => {
    if (!selectedStrategy || !pair?.subpools?.length) return defaultPool
    return pair.subpools.find(pool => pool.address === selectedStrategy) || defaultPool
  }, [selectedStrategy, pair, defaultPool])

  // Handle strategy selection
  const handleStrategySelect = (strategyId: string) => {
    setSelectedStrategy(strategyId)
  }

  return (
    <div className='flex flex-col'>
      {/* Strategy selection if multiple strategies are available */}
      {availableStrategies.length > 1 && (
        <div className='mt-4 flex flex-wrap gap-2'>
          {availableStrategies.map(strategy => (
            <button
              key={strategy.id}
              data-action='select'
              type='button'
              onClick={() => handleStrategySelect(strategy.id)}
              className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                selectedStrategy === strategy.id
                  ? 'border-primary-500 bg-primary-500/10 text-primary-500'
                  : 'border-neutral-700 bg-neutral-800 text-neutral-300 hover:border-neutral-600'
              }`}
            >
              {strategy.title || strategy.type}
            </button>
          ))}
        </div>
      )}

      {/* Strategy-specific deposit UI */}
      <div className='mt-4'>{selectedPool && <StrategyRenderer pool={selectedPool} />}</div>
    </div>
  )
}
