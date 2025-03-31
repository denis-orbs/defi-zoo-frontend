import { JSX } from 'react'

import BoostedRewardTokens from '@/components/boostedRewards'
import CustomTooltip from '@/components/tooltip'
import { TextHeading } from '@/components/typography'
import { InfoIcon, RocketIcon } from '@/svgs'

// RewardToken interface for consistency
interface RewardToken {
  logoURI: string
  symbol: string
  apr?: number | string
  address?: string
  isFinished?: boolean
}

interface AprDisplayProps {
  apr: number | string
  withTooltip?: boolean
  tooltip?: JSX.Element
  boosted?: boolean
  poolAddress?: string
  small?: boolean
  rewardTokens?: RewardToken[]
}

function AprDisplay({
  apr,
  withTooltip,
  tooltip,
  boosted,
  poolAddress,
  small,
  rewardTokens = [],
}: AprDisplayProps): JSX.Element {
  const hasRewardTokens = rewardTokens?.length > 0

  return (
    <div className='flex items-center justify-start gap-2'>
      <div className='flex items-center gap-1 text-nowrap rounded-full bg-primary-800/30 px-2 py-1 text-primary-500'>
        <div className='flex items-center gap-2'>
          {boosted && <RocketIcon className='h-4 w-4 fill-primary-400' />}
          <span className={`${small ? 'text-sm' : 'text-base'} font-bold`}>{apr}</span>
          {hasRewardTokens && <BoostedRewardTokens rewards={rewardTokens} className='ml-1.5' showMax={3} />}
        </div>
      </div>
      {withTooltip && tooltip && (
        <>
          <InfoIcon className='size-4 stroke-primary-800' data-tooltip-id={`apr-${poolAddress}`} />
          <CustomTooltip className='min-w-[130px]' id={`apr-${poolAddress}`}>
            <TextHeading className='text-sm'>APR</TextHeading>
            {tooltip}
          </CustomTooltip>
        </>
      )}
    </div>
  )
}

export default AprDisplay
