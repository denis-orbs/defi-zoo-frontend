'use client'

import { usePathname } from 'next/navigation'
import { useMemo } from 'react'

// import { useTranslation } from 'react-i18next'
import Tabs from '@/components/tabs'
import { SizeTypes } from '@/constant/type'

export default function PointsNavigation() {
  // const { t } = useTranslation()
  const pathname = usePathname()

  const tabData = useMemo(
    () => [
      {
        label: 'Leaderboard',
        href: '/points',
        isLink: true,
        active: pathname === '/points/leaderboard' || pathname === '/points',
      },
      {
        label: 'Referral',
        href: '/points/referral',
        isLink: true,
        active: pathname === '/points/referral',
      },
      {
        label: 'Badges (soon)',
        href: '/points/badges',
        isLink: true,
        active: pathname === '/points/badges',
        disabled: true,
      },
      // {
      //   label: 'Airdrop (soon)',
      //   href: '/points/airdrop',
      //   isLink: true,
      //   active: pathname === '/points/airdrop',
      //   disabled: true,
      // },
    ],
    [pathname],
  )

  return (
    <div className='mb-4 flex items-center justify-start'>
      <Tabs
        data={tabData}
        size={SizeTypes.Small}
        className='gap-0 rounded-sm bg-neutral-900 p-0'
        itemClassName='rounded-md text-[11px] md:text-sm px-6'
      />
    </div>
  )
}
