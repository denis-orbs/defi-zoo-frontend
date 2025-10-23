'use client'

import { JSX, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { tac } from 'viem/chains'
import { useChainId } from 'wagmi'

import NextImage from '@/components/image/NextImage'
import { Paragraph, TextHeading } from '@/components/typography'
import { FeatureFlag, isFeatureEnabled } from '@/config/featureFlag'
import { PAIR_TYPES } from '@/constant'
import { useProject } from '@/context/ProjectProvider'
import { formatAmount } from '@/lib/utils'
import { AprDisplayProps, ExtraReward, SubPool } from '@/state/apr/types'
import { useOptionsToken } from '@/state/assets'
import { PointData } from '@/state/pools/types'

/**
 * Component to display an extra reward item with icon, name and APR
 */
function ExtraRewardItem({ reward }: { reward: ExtraReward }) {
  return (
    <div className='flex flex-1 items-center justify-between'>
      <div className='flex items-center gap-1'>
        <NextImage src={reward.logoURI} alt={reward.symbol} width={14} height={14} className='rounded-full' />
        <span className='text-xs text-neutral-400'>{reward.symbol}</span>
      </div>
      <span className='text-xs text-neutral-400'>{formatAmount(reward.apr)}%</span>
    </div>
  )
}

/**
 * Component to display a point item with icon and clickable name
 */
function PointItem({ point }: { point: PointData }) {
  return (
    <div className='flex items-center gap-1'>
      <span className='text-xs text-neutral-400'>+</span>
      <NextImage src={point.logoUrl} alt={point.name} width={14} height={14} className='rounded-full' />
      <a
        href={point.infoUrl}
        target='_blank'
        rel='noopener noreferrer'
        className='text-xs text-neutral-400 hover:text-primary-400'
      >
        {point.name}
      </a>
    </div>
  )
}

/**
 * Component to display a pool's APR breakdown in the dropdown
 */
function PoolAprBreakdown({ pool }: { pool: SubPool }) {
  const extraRewardsApr = (pool.extraRewards || [])
    .filter(reward => !reward.isFinished)
    .reduce((sum, reward) => sum + (Number(reward.apr) || 0), 0)
  const rewardToken = useOptionsToken()

  const baseApr =
    pool.type?.toLowerCase() === PAIR_TYPES.INTEGRAL.toLowerCase()
      ? Number(pool.apr || pool.highApr || pool.lowApr || 0)
      : Number(pool.gauge?.apr || 0)

  const totalApr = baseApr + extraRewardsApr
  const activeExtraRewards = pool.extraRewards?.filter(reward => !reward.isFinished) || []

  const allRewards = [...activeExtraRewards]

  if (pool.gauge.apr > 0 && rewardToken.data) {
    const protocolTokenReward = {
      symbol: rewardToken.data.symbol,
      logoURI: rewardToken.data.logoURI,
      apr: Number(pool.gauge.apr),
      rewardPrice: rewardToken.data.price,
      tokenAddress: rewardToken.data.address,
      isFinished: false,
      rewardPerSecondUsd: ((pool.gauge.rewardPerSecond || 0) * (rewardToken.data.price || 0)).toString(),
      rewardPerSecond: (pool.gauge.rewardPerSecond ?? 0).toString(),
    }
    allRewards.push(protocolTokenReward)
  }

  return (
    <div className='flex flex-col gap-2'>
      <div className='flex justify-between gap-2'>
        <TextHeading className='text-xs'>{pool.title}</TextHeading>
        <Paragraph className='text-xs'>
          {totalApr > 0 || pool.points?.length === 0 ? `${formatAmount(totalApr)}%` : '∞'}
        </Paragraph>
      </div>
      {/* Extra rewards section */}
      {allRewards.length > 0 &&
        allRewards.map((reward, idx) => (
          <div key={idx} className='flex items-center gap-2 pl-2'>
            <ExtraRewardItem reward={reward} />
          </div>
        ))}

      {/* Points section */}
      {pool.points?.length > 0 &&
        pool.points.map((point, idx) => (
          <div key={idx} className='flex items-center gap-2 pl-2'>
            <PointItem point={point} />
          </div>
        ))}
    </div>
  )
}

/**
 * Component to display a list of subpools in the dropdown
 */
function MultiPoolDisplay({ subPools }: { subPools: SubPool[] }) {
  const { t } = useTranslation()
  return (
    <div className='flex flex-col gap-2'>
      <div className='mb-2 flex justify-between border-b border-neutral-600 pb-1'>
        <TextHeading className='text-xs'>{t('Strategy')}</TextHeading>
        <TextHeading className='text-xs'>{t('APR')}</TextHeading>
      </div>
      {subPools.map((pool, idx) => (
        <PoolAprBreakdown key={idx} pool={pool} />
      ))}
    </div>
  )
}

/**
 * Component to display standard APR (non-pool) in the dropdown
 */
function StandardAprDisplay({
  apr,
  extraRewards,
  points,
}: {
  apr: number | string
  extraRewards?: ExtraReward[]
  points?: PointData[]
}) {
  const { t } = useTranslation()
  // Parse APR value to handle both numeric and string formats
  const parseApr = (aprValue: string | number): number => {
    if (typeof aprValue === 'number') return aprValue
    return parseFloat(String(aprValue).replace('%', ''))
  }

  const baseApr = parseApr(apr)
  const activeExtraRewards = extraRewards?.filter(reward => !reward.isFinished) || []

  return (
    <div className='flex flex-col gap-2'>
      <div className='flex justify-between gap-2'>
        <TextHeading className='text-xs'>{t('Base APR')}</TextHeading>
        <Paragraph className='text-xs'>{formatAmount(baseApr)}%</Paragraph>
      </div>

      {/* Extra rewards section */}
      {activeExtraRewards.length > 0 &&
        activeExtraRewards.map((reward, idx) => (
          <div key={idx} className='flex items-center gap-2 pl-2'>
            <ExtraRewardItem reward={reward} />
          </div>
        ))}

      {/* Points section */}
      {points?.length > 0 &&
        points.map((point, idx) => (
          <div key={idx} className='flex items-center gap-2 pl-2'>
            <PointItem point={point} />
          </div>
        ))}
    </div>
  )
}

/**
 * Main AprDisplay component
 * Displays an APR pill that can be clicked to show a dropdown with APR breakdown
 */
export default function AprDisplay({
  apr,
  withTooltip: _withTooltip,
  tooltip: _tooltip,
  boosted,
  poolAddress: _poolAddress,
  small,
  minimal = false,
  isPool = false,
  subPools = [],
  extraRewards = [],
  points = [],
  noClick = false,
  className = '',
}: AprDisplayProps): JSX.Element {
  const { currentProject, currentColors } = useProject()
  const [isOpen, setIsOpen] = useState(false)
  const [position, setPosition] = useState<'left' | 'right'>('left')
  const containerRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const chainId = useChainId()
  const showExtraRewardsColumn = isFeatureEnabled(chainId, FeatureFlag.ShowExtraRewardsColumn)

  const allPoints = useMemo(() => {
    if (isPool) {
      return Array.from(new Map(subPools.flatMap(pool => pool.points || []).map(point => [point.name, point])).values())
    }
    return points
  }, [isPool, subPools, points])

  // Calculate maximum APR
  const maxApr = useMemo(() => {
    if (isPool) {
      return subPools.reduce((max, pool) => {
        const extraRewardsApr = (pool.extraRewards || [])
          .filter(reward => !reward.isFinished)
          .reduce((sum, reward) => sum + (Number(reward.apr) || 0), 0)

        const baseApr =
          pool.type?.toLowerCase() === PAIR_TYPES.INTEGRAL.toLowerCase()
            ? Number(pool.apr || pool.highApr || pool.lowApr || 0)
            : Number(pool.gauge?.apr || 0)

        const totalApr = baseApr + extraRewardsApr
        return Math.max(max, totalApr)
      }, 0)
    }

    const baseApr = typeof apr === 'number' ? apr : parseFloat(String(apr).replace('%', ''))
    const extraRewardsApr = extraRewards
      .filter(reward => !reward.isFinished)
      .reduce((sum, reward) => sum + (Number(reward.apr) || 0), 0)
    return baseApr + extraRewardsApr
  }, [isPool, subPools, apr, extraRewards])

  // Check if there are extra rewards
  const hasExtraRewards = useMemo(() => {
    if (isPool) {
      return subPools.some(pool => pool.extraRewards?.some(reward => !reward.isFinished))
    }
    return extraRewards.some(reward => !reward.isFinished)
  }, [isPool, subPools, extraRewards])

  // Get icons for the APR pill
  const allIcons = useMemo(() => {
    if (minimal) return null

    const allRewards = isPool
      ? subPools.flatMap(pool => pool.extraRewards?.filter(r => !r.isFinished) || [])
      : extraRewards.filter(r => !r.isFinished)

    // Deduplicate rewards by symbol
    const uniqueRewards = allRewards.filter(
      (reward, index, self) => index === self.findIndex(r => r.symbol === reward.symbol),
    )

    const allItems = [...uniqueRewards, ...allPoints]

    return allItems.length > 0 ? (
      <div className='flex -space-x-2'>
        {allItems.map((item, idx) => (
          <div key={idx} className='relative' style={{ zIndex: allItems.length - idx }}>
            <div
              className='size-5 rounded-full transition-transform hover:scale-110'
              style={{
                borderColor: currentColors.primary[700],
                borderWidth: '1px',
                backgroundColor: '#1f1f1f',
                position: 'relative',
              }}
            >
              <div className='absolute inset-0 rounded-full bg-neutral-700' />
              <div className='absolute inset-[1px] overflow-hidden rounded-full bg-neutral-700'>
                <NextImage
                  src={'logoURI' in item ? item.logoURI : item.logoUrl}
                  alt={'symbol' in item ? item.symbol : item.name}
                  className='size-full object-cover'
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    ) : null
  }, [isPool, subPools, extraRewards, allPoints, minimal, currentColors])

  // Position dropdown
  useEffect(() => {
    if (isOpen && containerRef.current && menuRef.current) {
      const containerRect = containerRef.current.getBoundingClientRect()
      const menuWidth = menuRef.current.offsetWidth
      const viewportWidth = window.innerWidth

      if (containerRect.left + menuWidth > viewportWidth - 20) {
        setPosition('right')
      } else {
        setPosition('left')
      }
    }
  }, [isOpen])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className={`relative ${className}`} ref={containerRef}>
      <div
        className={`flex items-center gap-2 ${!showExtraRewardsColumn && 'rounded-full bg-primary-800/30'} px-2 py-1 ${!minimal && !noClick ? 'cursor-pointer' : ''}`}
        onClick={() => !minimal && !noClick && setIsOpen(!isOpen)}
      >
        {(boosted || hasExtraRewards) && (
          <div
            className={`
            h-4 w-4 [mask-position:center] [mask-repeat:no-repeat] [mask-size:contain] [mask:url(/svgs/rocket.svg)]
            ${currentProject.chain.id === tac.id ? 'bg-gradient-to-r from-[#4158D0] via-[#CB89FE]/70 to-[#BE50C8]' : 'bg-primary-400'}
          `}
          />
        )}
        {maxApr > 0 ? (
          <span
            className={`${small ? 'text-sm' : ''} font-bold ${!showExtraRewardsColumn && 'text-primary-500'} text-gradient-numbers`}
          >
            {formatAmount(maxApr, true)}%
          </span>
        ) : (
          <span className={`text-xs font-bold ${!showExtraRewardsColumn && 'text-primary-500'}`}>
            {allPoints?.length > 0 ? 'Points' : '-'}
          </span>
        )}
        {!minimal && !showExtraRewardsColumn && allIcons}
      </div>

      {isOpen && !minimal && !noClick && (
        <div
          ref={menuRef}
          className={`absolute top-full z-50 mt-2 rounded-lg border border-neutral-600 bg-neutral-800 p-3 shadow-lg ${
            position === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          <div className='flex w-[220px] max-w-[90vw] flex-col gap-2'>
            {isPool ? (
              <MultiPoolDisplay subPools={subPools} />
            ) : (
              <StandardAprDisplay apr={apr} extraRewards={extraRewards} points={points} />
            )}
          </div>
        </div>
      )}
    </div>
  )
}
