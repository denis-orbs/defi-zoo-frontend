import NextImage from '@/components/image/NextImage'
import { useProject } from '@/context/ProjectProvider'

// Interface for reward tokens
interface RewardToken {
  logoURI: string
  symbol: string
  apr?: number | string
  address?: string
  isFinished?: boolean
}

interface BoostedRewardTokensProps {
  rewards: RewardToken[]
  className?: string
  showMax?: number
}

export default function BoostedRewardTokens({ rewards, className = '', showMax = 3 }: BoostedRewardTokensProps) {
  const { currentColors } = useProject()

  // Filter out finished rewards and ones without logoURI
  const activeRewards = rewards.filter(reward => !reward.isFinished && !!reward.logoURI)

  if (!activeRewards?.length) return null

  // Limit the number of tokens shown
  const displayedRewards = showMax ? activeRewards.slice(0, showMax) : activeRewards
  const remainingCount = activeRewards.length - displayedRewards.length

  return (
    <div className={`relative flex items-center ${className}`}>
      <div className='relative z-0 flex -space-x-[6px]'>
        {[...displayedRewards].reverse().map((reward, index) => (
          <div key={`reward-${index}`} className='relative' style={{ zIndex: index + 1 }}>
            <div
              className='size-[18px] rounded-full'
              style={{
                borderColor: currentColors.neutral[500],
                borderWidth: '1px',
                backgroundColor: '#1f1f1f',
                position: 'relative',
                boxShadow: '0 0 0 1px rgba(0, 0, 0, 0.1)',
              }}
            >
              <div className='absolute inset-0 rounded-full bg-neutral-700' />
              <div className='absolute inset-[1px] overflow-hidden rounded-full bg-neutral-700'>
                <NextImage src={reward.logoURI} alt={reward.symbol} className='size-full object-cover' />
              </div>
            </div>
          </div>
        ))}
        {remainingCount > 0 && (
          <div className='relative' style={{ zIndex: displayedRewards.length + 1 }}>
            <div
              className='flex size-[18px] items-center justify-center rounded-full text-[9px] font-bold'
              style={{
                borderColor: currentColors.neutral[500],
                borderWidth: '1px',
                backgroundColor: currentColors.primary[800],
                color: currentColors.primary[400],
                position: 'relative',
                boxShadow: '0 0 0 1px rgba(0, 0, 0, 0.1)',
              }}
            >
              +{remainingCount}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
