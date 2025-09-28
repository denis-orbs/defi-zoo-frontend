'use client'

import Spline from '@splinetool/react-spline'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { useTranslation } from 'react-i18next'

import { TrailingButton } from '@/components/buttons/Button'
import { useProject } from '@/context/ProjectProvider'
import { ProjectCore } from '@/modules/Home/Stats/Features/ProjectCore'

// import { MainHero } from './MainHero'

// t('home.heroTitle.lynex')
// t('home.heroTitle.ocelex')
// t('home.heroTitle.catex')
// t('home.heroText.lynex')
// t('home.heroText.ocelex')
// t('home.heroText.catex')
// t('home.tradeNow')
// t('home.tradeCard.title')
// t('home.tradeCard.description')
// t('home.stakeCard.title')
// t('home.stakeCard.description')
// t('home.liquidityCard.title')
// t('home.liquidityCard.description')

function Hero() {
  const { push } = useRouter()
  const { t } = useTranslation()
  const { currentProject } = useProject()
  return (
    <>
      <div className='absolute w-full lg:-mt-[92px]'>
        {/* <HomeImage
          alt='background'
          src={currentProject.homeContent.heroDesktopBackground}
          className='absolute z-[25] hidden h-[944px] w-full object-cover opacity-40 lg:block'
        /> */}
        {/* mobile backgrounds */}
        {/* <HomeImage
          src={currentProject.homeContent.heroMobileBackground}
          alt='thean blob mobile'
          height={687}
          width={393}
          className='absolute w-full lg:hidden'
        /> */}
      </div>
      <div className='home-hero-container align-center flex w-full flex-col-reverse justify-start px-8 py-0 pt-[20px] lg:mx-auto lg:max-w-[1000px] lg:flex-row xl:max-w-[1104px] 2xl:max-w-[1200px]'>
        <div className='home-hero-text flex flex-col justify-center'>
          <h1 className='z-30 mb-[24px] flex text-left text-4xl font-bold lg:w-[550px] lg:text-5xl'>
            {t(currentProject.homeContent.heroTitle)}
          </h1>
          <p className='color-neutral-200 heading-[30px]  text-left text-[16px] md:text-[18px] '>
            {t(currentProject.homeContent.heroText)}
          </p>
          <TrailingButton className='z-30 mt-8 max-w-[180px] lg:mt-10' onClick={() => push('/swap')}>
            {t(currentProject.homeContent.tradeButton)}
          </TrailingButton>
          {/* <MainHero /> */}
        </div>
        {currentProject.homeContent.heroLogo.includes('spline.design') ? (
          <Spline
            scene={currentProject.homeContent.heroLogo}
            className='home-logo mx-auto -mb-[32px] mt-0 min-h-[475px] min-w-[80%] md:min-w-[50%]'
          />
        ) : (
          // <Image
          //   src={currentProject.homeContent.heroLogo}
          //   width={100}
          //   height={100}
          //   className='home-logo mx-auto -mb-[32px] mt-0 h-[475px] w-[80%] object-scale-down md:w-[50%]'
          //   alt='logo'
          // />
          <motion.div
            initial={{ opacity: 0, filter: 'blur(12px)' }}
            animate={{ opacity: 1, filter: 'blur(0px)' }}
            transition={{ duration: 0.4, ease: 'linear' }}
            className='home-logo mx-auto -mb-[32px] mt-0 h-[475px] w-[80%] object-scale-down md:w-[50%]'
          >
            <ProjectCore />
          </motion.div>
        )}
      </div>
    </>
  )
}

export default Hero
