'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useMemo, useState } from 'react'

// import { useTranslation } from 'react-i18next'
import RankIndicator from '@/components/points/RankIndicator'
import Table from '@/components/table'
import { SortOption } from '@/components/table/SortOption'
import { TextHeading } from '@/components/typography'
import { useProject } from '@/context/ProjectProvider'
import { LeaderboardEntry, usePointsLeaderboard } from '@/hooks/usePoints'
import { formatPoints } from '@/lib/utils'

export default function LeaderboardTable() {
  // const { t } = useTranslation()
  const { currentProject } = useProject()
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
        width: 'w-[8%]',
        justify: 'justify-start',
        minWidth: 'min-w-16',
      },
      {
        label: 'Account',
        value: 'address',
        width: 'w-[30%]',
        justify: 'justify-start',
        minWidth: 'min-w-40',
        disabled: true,
      },
      {
        label: 'Active Traders',
        value: 'activeTraders',
        width: 'w-[20%]',
        justify: 'justify-start',
        minWidth: 'min-w-32',
      },
      {
        label: 'Volume Generated',
        value: 'volumeGenerated',
        width: 'w-[22%]',
        justify: 'justify-start',
        minWidth: 'min-w-36',
      },
      {
        label: 'Points',
        value: 'points',
        width: 'w-[20%]',
        justify: 'justify-center',
        minWidth: 'min-w-32',
      },
    ],
    [],
  )

  const tableData = useMemo(() => {
    if (!leaderboardData) return []

    const sortedData = [...leaderboardData]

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
    <div className='flex flex-col gap-4'>
      <div className='flex items-center justify-between'>
        <div className='flex items-center gap-2'>
          <Image src='/projects/ionex/star.svg' alt='Leaderboard' width={20} height={20} />
          <TextHeading className='text-2xl'>Points Leaderboard</TextHeading>
        </div>
        <Link
          href={currentProject.socials.docs}
          target='_blank'
          rel='noopener noreferrer'
          className='text-sm text-neutral-100 transition-colors hover:text-primary-400'
        >
          How to earn points →
        </Link>
      </div>
      <Table
        className=''
        sortOptions={sortOptions}
        data={tableData}
        sort={sort}
        setSort={setSort}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        loading={isLoading}
        pageSize={10}
        tableBasic
      />
    </div>
  )
}
