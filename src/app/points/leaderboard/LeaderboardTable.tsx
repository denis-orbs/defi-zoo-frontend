'use client'

import { useMemo, useState } from 'react'

import { type LeaderboardMode, getPointsForMode, modeToLabel, modeToSortBy } from '@/app/points/SubLeaderboardTabs'
// import { useTranslation } from 'react-i18next'
import RankIndicator from '@/components/points/RankIndicator'
import Table from '@/components/table'
import { SortOption } from '@/components/table/SortOption'
import { LeaderboardEntry, usePointsLeaderboard } from '@/hooks/usePoints'
import { formatAddress, formatPoints } from '@/lib/utils'

interface LeaderboardTableProps {
  mode?: LeaderboardMode
}

export default function LeaderboardTable({ mode = 'global' }: LeaderboardTableProps) {
  // const { t } = useTranslation()
  const { data: leaderboardData, isLoading } = usePointsLeaderboard(50, 0, modeToSortBy(mode))
  const [currentPage, setCurrentPage] = useState(1)
  const [sort, setSort] = useState<SortOption>({
    label: 'Points',
    value: 'points',
    isDesc: true,
  })

  const sortOptions: SortOption[] = useMemo(
    () => [
      {
        label: '#',
        value: 'rank',
        width: 'w-[20%] md:w-[8%]',
        justify: 'justify-start',
      },
      {
        label: 'User',
        value: 'user',
        width: 'w-[50%] md:w-[30%]',
        justify: 'justify-start',
        disabled: true,
      },
      {
        label: 'Perps Points',
        value: 'perpsPoints',
        width: 'w-[20%]',
        justify: 'justify-start',
        hiddenMobile: true,
      },
      {
        label: 'LP Points',
        value: 'lpPoints',
        width: 'w-[22%]',
        justify: 'justify-start',
        hiddenMobile: true,
      },
      {
        label: modeToLabel(mode),
        value: 'modePoints',
        width: 'w-[30%] md:w-[20%]',
        justify: 'justify-center',
      },
    ],
    [mode],
  )

  const tableData = useMemo(() => {
    if (!leaderboardData) return []

    const sortedData =
      leaderboardData.length > 3 ? [...leaderboardData].slice(3, leaderboardData.length) : [...leaderboardData]

    // Apply sorting
    if (sort.value === 'rank') {
      sortedData.sort((a, b) => (sort.isDesc ? b.rank - a.rank : a.rank - b.rank))
    } else if (sort.value === 'modePoints') {
      sortedData.sort((a, b) =>
        sort.isDesc
          ? getPointsForMode(b, mode) - getPointsForMode(a, mode)
          : getPointsForMode(a, mode) - getPointsForMode(b, mode),
      )
    } else if (sort.value === 'perpsPoints') {
      sortedData.sort((a, b) =>
        sort.isDesc ? b.totalPerpsPoints - a.totalPerpsPoints : a.totalPerpsPoints - b.totalPerpsPoints,
      )
    } else if (sort.value === 'lpPoints') {
      sortedData.sort((a, b) =>
        sort.isDesc
          ? b.pointsPoolShareEffective - a.pointsPoolShareEffective
          : a.pointsPoolShareEffective - b.pointsPoolShareEffective,
      )
    }

    return sortedData.map((entry: LeaderboardEntry) => ({
      rank: (
        <div className='flex justify-center'>
          <RankIndicator rank={entry.rank} />
        </div>
      ),
      user: <div className='font-medium'>{formatAddress(entry.user)}</div>,
      perpsPoints: (
        <div className='text-center font-medium'>
          {entry.totalPerpsPoints ? formatPoints(entry.totalPerpsPoints) : 0}
        </div>
      ),
      lpPoints: (
        <div className='text-right font-medium'>
          {entry.pointsPoolShareEffective ? `${formatPoints(entry.pointsPoolShareEffective)}` : 0}
        </div>
      ),
      modePoints: <div className='text-right font-medium'>{formatPoints(getPointsForMode(entry, mode))}</div>,
    }))
  }, [leaderboardData, sort, mode])

  return (
    <div className='mx-4 lg:mx-20'>
      <Table
        className='text-sm'
        sortOptions={sortOptions}
        data={tableData}
        sort={sort}
        setSort={setSort}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        loading={isLoading}
        pageSize={50}
        zebraStripe
        compact
      />
    </div>
  )
}
