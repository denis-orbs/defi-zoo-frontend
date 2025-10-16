import { cn, formatAmount } from '@/lib/utils'

interface RankIndicatorProps {
  rank: number
  className?: string
}

export default function RankIndicator({ rank, className }: RankIndicatorProps) {
  const getCircleColor = (_rank: number) => {
    switch (_rank) {
      case 1:
        return 'bg-yellow-300/50 border border-yellow-300'
      case 2:
        return 'bg-gray-300/50 border border-gray-300'
      case 3:
        return 'bg-amber-600/50 border border-amber-300'
      default:
        return 'bg-primary-600/10 border border-primary-800/50'
    }
  }

  return (
    <div
      className={cn(
        'relative flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium text-white',
        getCircleColor(rank),
        className,
      )}
    >
      <span className='z-10'>{formatAmount(rank, true, 0)}</span>
    </div>
  )
}
