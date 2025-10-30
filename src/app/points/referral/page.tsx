'use client'

import { TrailingButton } from '@/components/buttons/Button'
// import { useTranslation } from 'react-i18next'
import { Paragraph, TextHeading } from '@/components/typography'
import { useProject } from '@/context/ProjectProvider'

export default function ReferralPage() {
  // const { t } = useTranslation()

  const { currentProject } = useProject()

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col items-center justify-center py-20 text-center'>
        <TextHeading className='mb-4 text-xl'>Referral System</TextHeading>
        <Paragraph className='text-neutral-400'>Refer friends and earn bonus points</Paragraph>
        <TrailingButton
          className='z-30 mt-8 max-w-[280px] lg:mt-10'
          onClick={() => {
            window.open(`${currentProject.perpsUrl}/referrals`, '_blank')
          }}
        >
          Create referral link
        </TrailingButton>
      </div>
    </div>
  )
}
