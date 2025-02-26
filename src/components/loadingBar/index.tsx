import { cn } from '@/lib/utils'

interface ProgressBarProps {
  progress: number
  glow?: boolean
  label?: string | React.ReactNode
  className?: string
  barClassName?: string
}

export default function ProgressBar({ progress, glow = false, label, className, barClassName }: ProgressBarProps) {
  const clampedProgress = Math.min(Math.max(progress, 0), 100)

  return (
    <div
      className={cn(
        'relative h-5 w-full overflow-hidden rounded-xl border border-neutral-700 bg-neutral-800',
        className,
      )}
    >
      <div
        className={cn(
          'relative h-full overflow-hidden rounded-xl rounded-r-none border-r-2 border-buttonText transition-all duration-300',
          glow ? (clampedProgress >= 100 ? 'bg-success-600' : 'bg-primary-600') : 'bg-primary-600',
          'shadow-[0_0_10px_rgba(var(--primary-600-rgb),0.3)]',
          barClassName,
        )}
        style={{ width: `${clampedProgress}%` }}
      >
        {glow && (
          <div
            className='absolute inset-0 animate-pulse-glow'
            style={{
              background: 'linear-gradient(to right, transparent, rgba(255,255,255,0.3), transparent)',
              width: '50%',
              height: '100%',
            }}
          />
        )}
      </div>
      {label && (
        <span className='absolute inset-0 flex items-center justify-center text-xs font-semibold text-buttonText'>
          {label}
        </span>
      )}
    </div>
  )
}
