'use client'

import { useMemo, useState } from 'react'

// import { useTranslation } from 'react-i18next'
import RankIndicator from '@/components/points/RankIndicator'
import Table from '@/components/table'
import { SortOption } from '@/components/table/SortOption'
import { LeaderboardEntry, usePointsLeaderboard } from '@/hooks/usePoints'
import { formatPoints } from '@/lib/utils'

export default function LeaderboardTable() {
  // const { t } = useTranslation()
  const { data: leaderboardData, isLoading } = usePointsLeaderboard()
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
        label: 'Account',
        value: 'address',
        width: 'w-[50%] md:w-[30%]',
        justify: 'justify-start',
        disabled: true,
      },
      {
        label: 'Active Traders',
        value: 'activeTraders',
        width: 'w-[20%]',
        justify: 'justify-start',
        hiddenMobile: true,
      },
      {
        label: 'Volume Generated',
        value: 'volumeGenerated',
        width: 'w-[22%]',
        justify: 'justify-start',
        hiddenMobile: true,
      },
      {
        label: 'Points',
        value: 'points',
        width: 'w-[30%] md:w-[20%]',
        justify: 'justify-center',
      },
    ],
    [],
  )

  const tableData = useMemo(() => {
    if (!leaderboardData) return []

    const sortedData = [...leaderboardData].slice(3, leaderboardData.length)

    // Apply sorting
    if (sort.value === 'rank') {
      sortedData.sort((a, b) => (sort.isDesc ? b.rank - a.rank : a.rank - b.rank))
    } else if (sort.value === 'points') {
      sortedData.sort((a, b) => (sort.isDesc ? b.points - a.points : a.points - b.points))
    } else if (sort.value === 'activeTraders') {
      sortedData.sort((a, b) => (sort.isDesc ? b.activeTraders - a.activeTraders : a.activeTraders - b.activeTraders))
    } else if (sort.value === 'volumeGenerated') {
      sortedData.sort((a, b) =>
        sort.isDesc ? b.volumeGenerated - a.volumeGenerated : a.volumeGenerated - b.volumeGenerated,
      )
    }

    return sortedData.map((entry: LeaderboardEntry) => ({
      rank: (
        <div className='flex justify-center'>
          <RankIndicator rank={entry.rank} />
        </div>
      ),
      address: <div>{entry.address}</div>,
      activeTraders: <div className='text-center font-medium'>{entry.activeTraders}</div>,
      volumeGenerated: <div className='text-right font-medium'>${formatPoints(entry.volumeGenerated)}</div>,
      points: <div className='text-right font-medium'>{formatPoints(entry.points)}</div>,
    }))
  }, [leaderboardData, sort])

  return (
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
  )
}
