'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'

import Userboard from '@/app/points/leaderboard/Userboard'
import { TextHeading } from '@/components/typography'
import { useProject } from '@/context/ProjectProvider'

import Podium from './leaderboard/LeaderBoardPodium'
import LeaderboardTable from './leaderboard/LeaderboardTable'
import SubLeaderboardTabs, { getModeFromSearchParams } from './SubLeaderboardTabs'

export default function PointsPage() {
  const { currentProject } = useProject()
  const searchParams = useSearchParams()
  const mode = getModeFromSearchParams(searchParams)
  return (
    <div className='flex flex-col gap-6'>
      <div className='flex items-center justify-between'>
        <div className='flex items-center gap-1 md:gap-2'>
          <Image src='/projects/ionex/star.svg' alt='Leaderboard' width={20} height={20} />
          <TextHeading className='text-xl md:text-2xl'>Points Leaderboard</TextHeading>
        </div>
        <Link
          href={currentProject.pointsDocs || currentProject.socials.docs}
          target='_blank'
          rel='noopener noreferrer'
          className='text-xs text-primary-500 transition-colors hover:underline md:text-sm'
        >
          How to earn points →
        </Link>
      </div>
      <SubLeaderboardTabs />
      <Userboard mode={mode} />
      <Podium mode={mode} />
      <LeaderboardTable mode={mode} />
    </div>
  )
}
