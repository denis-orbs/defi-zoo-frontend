import { formatAmount } from '@/lib/utils'
import { UniswapIcon } from '@/svgs'

interface UniAprProps {
  apr: number | string
}

export default function UniApr({ apr }: UniAprProps) {
  const formattedApr = apr === null || apr === undefined || apr === 0 ? '-' : formatAmount(apr, true)
  const hasExtraRewards = typeof apr === 'number' && apr > 0
  return hasExtraRewards ? (
    <div className='flex items-center gap-2 rounded-full bg-primary-800/30 px-2 py-1'>
      <UniswapIcon className='h-5 w-5 rounded-full' />
      <span className='font-bold text-primary-500'>{formattedApr}%</span>
    </div>
  ) : (
    <span className='font-bold'>-</span>
  )
}
