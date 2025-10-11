'use client'

import LeaderboardTable from './leaderboard/LeaderboardTable'

export default function PointsPage() {
  return (
    <div className='flex flex-col gap-6'>
      <LeaderboardTable />
    </div>
  )
}
