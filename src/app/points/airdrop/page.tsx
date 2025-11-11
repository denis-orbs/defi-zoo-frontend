'use client'

// import { useTranslation } from 'react-i18next'

import { Paragraph, TextHeading } from '@/components/typography'

export default function AirdropPage() {
  // const { t } = useTranslation()

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col items-center justify-center py-20 text-center'>
        <TextHeading className='mb-4 text-xl'>Airdrop</TextHeading>
        <Paragraph className='text-neutral-400'>Coming Soon - Claim your airdrop rewards</Paragraph>
      </div>
    </div>
  )
}
