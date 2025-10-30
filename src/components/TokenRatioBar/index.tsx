import CircleImage from '@/components/image/CircleImage'
import { cn } from '@/lib/utils'

interface TokenRatioBarProps {
  token0: {
    symbol: string
    logoURI: string
  }
  token1: {
    symbol: string
    logoURI: string
  }
  token0Percent: number | string
  className?: string
}

export default function TokenRatioBar({ token0, token1, token0Percent, className }: TokenRatioBarProps) {
  const token0PercentNum = Math.min(Math.max(Number(token0Percent), 0), 100)
  const token1Percent = 100 - token0PercentNum - 0.01

  return (
    <div className={cn('relative flex h-[28px] w-full rounded-full border border-neutral-700', className)}>
      {/* Token 0 Segment */}
      <div
        className='relative flex h-full items-center rounded-l-full border-r-2 border-primary-700 bg-primary-800'
        style={{ width: `${token0PercentNum}%` }}
      >
        <CircleImage src={token0.logoURI} alt={token0.symbol} className='mx-1 h-5 w-5' />
        <span className='whitespace-nowrap text-xs font-semibold text-white'>
          {token0.symbol} ({Math.round(token0PercentNum)}%)
        </span>
      </div>

      {/* Token 1 Segment */}
      <div
        className='relative flex h-full items-center justify-end rounded-r-full bg-neutral-800'
        style={{ width: `${token1Percent}%` }}
      >
        <span className='whitespace-nowrap text-xs font-semibold text-white'>
          {token1.symbol} ({Math.round(token1Percent)}%)
        </span>
        <CircleImage src={token1.logoURI} alt={token1.symbol} className='mx-1 h-5 w-5' />
      </div>
    </div>
  )
}
