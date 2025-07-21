import { unichain } from 'viem/chains'
import { useChainId } from 'wagmi'

import { useStats } from '@/hooks/useStats'
import { formatAmount } from '@/lib/utils'

import { Paragraph } from '../typography'

export function StatsDisplay() {
  const chainId = useChainId()
  const { data: stats } = useStats()

  if (chainId !== unichain.id) {
    return null
  }

  if (!stats) {
    return null
  }

  return (
    <>
      {/* Desktop version */}
      <div className='hidden items-center gap-4 lg:flex'>
        <div className='flex items-center gap-2 rounded-lg border border-neutral-700 bg-neutral-700 p-2 lg:py-2.5 xl:px-3'>
          <Paragraph className='text-xs text-neutral-400'>TVL</Paragraph>
          <Paragraph className='text-xs font-medium lg:text-base'>${formatAmount(stats.tvl, false, 2)}</Paragraph>
        </div>
        <div className='flex items-center gap-2 rounded-lg border border-neutral-700 bg-neutral-700 p-2 lg:py-2.5 xl:px-3'>
          <Paragraph className='text-xs text-neutral-400'>MCap</Paragraph>
          <Paragraph className='text-xs font-medium lg:text-base'>${formatAmount(stats.marketCap, false, 2)}</Paragraph>
        </div>
      </div>

      {/* Mobile version - Just TVL */}
      <div className='flex items-center gap-1.5 lg:hidden'>
        <div className='flex items-center gap-1.5 rounded-lg border border-neutral-700 bg-neutral-700 px-2.5 py-1.5'>
          <Paragraph className='text-[10px] text-neutral-400'>TVL</Paragraph>
          <Paragraph className='text-[10px] font-medium'>${formatAmount(stats.tvl, false, 1)}</Paragraph>
        </div>
      </div>
    </>
  )
}
