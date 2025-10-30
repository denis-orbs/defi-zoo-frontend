'use client'

import { usePathname, useSearchParams } from 'next/navigation'

import Tabs from '@/components/tabs'
import { SizeTypes } from '@/constant/type'

export type LeaderboardMode = 'global' | 'lp' | 'perps' | 'social'

export function getModeFromSearchParams(searchParams: URLSearchParams | any): LeaderboardMode {
  const board = searchParams.get('board') as LeaderboardMode | null
  if (board === 'lp' || board === 'perps' || board === 'social') return board
  return 'global'
}

export default function SubLeaderboardTabs() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const mode = getModeFromSearchParams(searchParams)

  const buildHref = (nextMode: LeaderboardMode) => {
    const query = new URLSearchParams(searchParams.toString())
    if (nextMode === 'global') {
      query.delete('board')
    } else {
      query.set('board', nextMode)
    }
    return `${pathname}?${query.toString()}`
  }

  const tabData = [
    { label: 'Global', href: buildHref('global'), isLink: true, active: mode === 'global' },
    { label: 'LP', href: buildHref('lp'), isLink: true, active: mode === 'lp' },
    { label: 'Perps', href: buildHref('perps'), isLink: true, active: mode === 'perps' },
    { label: 'Social (soon)', isLink: false, disabled: true, active: mode === 'social' },
  ]

  return (
    <div className='mb-2 flex items-center justify-start'>
      <Tabs
        data={tabData}
        size={SizeTypes.Small}
        className='gap-0 rounded-sm bg-neutral-900 p-0'
        itemClassName='rounded-md text-[11px] md:text-sm px-6'
      />
    </div>
  )
}

export const modeToSortBy = (mode: LeaderboardMode) => {
  switch (mode) {
    case 'lp':
      return 'pointsPoolShareEffective' as const
    case 'perps':
      return 'totalPerpsPoints' as const
    case 'social':
      return 'totalSubmissionPoints' as const
    case 'global':
    default:
      return 'totalPoints' as const
  }
}

export const modeToLabel = (mode: LeaderboardMode) => {
  switch (mode) {
    case 'lp':
      return 'LP Points'
    case 'perps':
      return 'Perps Points'
    case 'social':
      return 'Social Points'
    case 'global':
    default:
      return 'Total Points'
  }
}

export const getPointsForMode = (
  entry: {
    totalPoints?: number
    combinedScore?: number
    pointsPoolShareEffective?: number
    totalPerpsPoints?: number
    totalSubmissionPoints?: number
  },
  mode: LeaderboardMode,
) => {
  switch (mode) {
    case 'lp':
      return entry.pointsPoolShareEffective || 0
    case 'perps':
      return entry.totalPerpsPoints || 0
    case 'social':
      return entry.totalSubmissionPoints || 0
    case 'global':
    default:
      return (entry.totalPoints ?? entry.combinedScore) || 0
  }
}
