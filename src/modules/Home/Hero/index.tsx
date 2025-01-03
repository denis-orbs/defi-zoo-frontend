'use client'

import Spline from '@splinetool/react-spline/next'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'

import { TrailingButton } from '@/components/buttons/Button'
import { useProject } from '@/context/ProjectProvider'

// import { MainHero } from './MainHero'
import HomeImage from '../Common/HomeImage'

function Hero() {
  const { push } = useRouter()
  const t = useTranslations()
  const { currentProject } = useProject()

  return (
    <>
      <div className='absolute w-full lg:-mt-[92px]'>
        <HomeImage
          alt='background'
          src={currentProject.homeContent.heroDesktopBackground}
          className='absolute z-[25] hidden h-[944px] w-full border object-cover opacity-40 lg:block'
        />
        {/* mobile backgrounds */}
        <HomeImage
          src={currentProject.homeContent.heroMobileBackground}
          alt='thean blob mobile'
          height={687}
          width={393}
          className='absolute w-full lg:hidden'
        />
      </div>
      <div className='flex w-full flex-col-reverse px-8 py-0 pt-[96px] lg:mx-auto lg:max-w-[968px] lg:flex-row xl:max-w-[1104px] 2xl:max-w-[1200px]'>
        <div>
          <h1 className='font-aeronik z-30 mb-[24px] text-left text-4xl font-bold lg:text-6xl'>
            {currentProject.homeContent.heroTitle}
          </h1>
          <p className='color-neutral-200 heading-[30px] text-left font-archia text-[16px] md:text-[18px] '>
            {currentProject.homeContent.heroText}
          </p>
          <TrailingButton className='z-30 mt-8 lg:mt-10' onClick={() => push('/swap')}>
            {t('Trade Now')}
          </TrailingButton>
          {/* <MainHero /> */}
        </div>
        {currentProject.homeContent.heroLogo.includes('spline.design') ? (
          <Spline
            scene={currentProject.homeContent.heroLogo}
            className='mx-auto -mb-[32px] mt-0 min-h-[475px] min-w-[80%] border md:min-w-[50%]'
          />
        ) : (
          <Image
            src={currentProject.homeContent.heroLogo}
            width={100}
            height={100}
            className='mx-auto -mb-[32px] mt-0 h-[475px] w-[80%] object-scale-down md:w-[50%]'
            alt='logo'
          />
        )}
      </div>
    </>
  )
}

export default Hero
