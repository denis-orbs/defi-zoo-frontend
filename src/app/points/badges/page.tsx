'use client'

// import { useTranslation } from 'react-i18next'

import { Paragraph, TextHeading } from '@/components/typography'

export default function BadgesPage() {
  // const { t } = useTranslation()

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col items-center justify-center py-20 text-center'>
        <TextHeading className='mb-4 text-xl'>Achievement Badges</TextHeading>
        <Paragraph className='text-neutral-400'>Coming Soon - Unlock badges for your achievements</Paragraph>
      </div>
    </div>
  )
}
