'use client'

import { useTranslations } from 'next-intl'
import styles from 'tailwind.config'

import ConnectButton from '@/components/buttons/ConnectButton'

export default function NotConnected() {
  const t = useTranslations()

  return (
    <div className='px-6'>
      <div className='flex w-full flex-col items-center justify-center gap-4 py-40'>
        <div className='flex flex-col items-center gap-3'>
          <h2>{t(`Begin your DeFi journey on ${styles.projectTitle}`)}</h2>
        </div>
        <ConnectButton />
      </div>
    </div>
  )
}
