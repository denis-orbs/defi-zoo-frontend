'use client'

import Image from 'next/image'
import { useTranslation } from 'react-i18next'

import { TrailingButton } from '@/components/buttons/Button'
import { useProject } from '@/context/ProjectProvider'

import { CommunityStars } from './CommunityStars'

function Community() {
  const { t } = useTranslation()
  const { currentProject } = useProject()

  return (
    <div className='relative mx-auto flex max-h-[1152px] flex-col items-center justify-center overflow-hidden px-10 py-[80px] md:py-[138px]'>
      <CommunityStars className='absolute inset-0 left-1/2 top-0 h-[179px] -translate-x-[46%] md:-top-4 md:h-[279px] md:-translate-x-1/2' />
      <Image
        width={160}
        height={80}
        className='mb-4 h-auto w-[160px] cursor-pointer object-contain'
        src={currentProject.branding.logoUri}
        alt={`${currentProject.title} logo`}
      />
      <div className='flex flex-col items-center justify-center'>
        <div className=' text-center text-[32px] font-semibold leading-[40px] tracking-[-0.96px] lg:text-5xl lg:leading-[56px] lg:tracking-[-1.44px]'>
          {currentProject.homeContent.community?.title || t('Connect on Discord')}
        </div>
        <TrailingButton
          className='mt-4'
          onClick={() => {
            // TODO: Update to dynamic docs
            window.open(currentProject.socials.discord || currentProject.socials.telegram, '_blank')
          }}
        >
          {currentProject.homeContent.community?.ctaButton || t('Join Discord')}
        </TrailingButton>
      </div>
    </div>
  )
}

export default Community
