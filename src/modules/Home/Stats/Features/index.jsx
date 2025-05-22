'use client'

import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { TrailingButton } from '@/components/buttons/Button'
import { useProject } from '@/context/ProjectProvider'
import { cn, goToDoc } from '@/lib/utils'

import { FeatureIllustration } from './FeatureIllustration'
import { IntroductionIllustration } from './IntroductionIllustration'
import { ProjectCore } from './ProjectCore'
import { StakeAndEarn } from './StakeAndEarn'
import { Heading } from '../../Common/Heading'

const features = ['introduction', 'stake_and_earn', 'project_core']

function FeatureScroller({ setFeature, currentFeatureIndex }) {
  const containerRef = useRef(null)

  return (
    <div ref={containerRef} className='relative w-0.5 bg-primary-950'>
      <motion.div
        initial={{ y: 0 }}
        animate={{ y: `${currentFeatureIndex * 100}%` }}
        transition={{ duration: 0.5, type: 'spring', stiffness: 260, damping: 25 }}
        className={cn('absolute w-full rounded-lg', 'bg-primary-600')}
        style={{
          height: `calc(100% / ${features.length})`,
        }}
      />
      {[...Array(features.length)].map((_, idx) => (
        <motion.div
          key={`scroller-${idx}`}
          onClick={() => setFeature(features[idx])}
          className={cn(
            'absolute w-full cursor-pointer',
            'before:absolute before:right-0 before:inline-block before:h-full before:w-8',
            'after:absolute after:left-0 after:inline-block after:h-full after:w-8',
          )}
          style={{
            height: `calc(100% / ${features.length})`,
            top: `${(idx / features.length) * 100}%`,
          }}
        />
      ))}
    </div>
  )
}

export function Features() {
  const [feature, setFeature] = useState(features[0])
  const { push } = useRouter()
  const { t } = useTranslation()
  const { currentProject } = useProject()

  const featuresInfo = {
    introduction: {
      heading: t('features.introducing', { project: currentProject.title }),
      title: t('features.introducing', { project: currentProject.title }),
      description:
        currentProject.homeContent.tradeCard?.description ||
        `${currentProject.title}'s smart routing, deep liquidity, and latest AMM technology allow you to enjoy low slippage and high returns when swapping one cryptocurrency for another.`,
      buttonAction: '',
      background: '',
      label: t('features.tradeNow'),
      action: () => {
        push('/swap')
      },
    },
    stake_and_earn: {
      heading: t('features.passiveIncome'),
      title: t('features.passiveIncome'),
      description: currentProject.homeContent.stakeCard?.description || 'Stake Description',
      buttonAction: '',
      background: '',
      label: t('features.learnMore'),
      action: () => {
        goToDoc(currentProject.socials.docs)
      },
    },
    project_core: {
      heading: t('features.introducing', { project: currentProject.title }),
      title: t('features.introducing', { project: currentProject.title }),
      description:
        currentProject.homeContent.liquidityCard?.description ||
        `${currentProject.title}'s smart routing, deep liquidity, and latest AMM technology allow you to enjoy low slippage and high return when swapping one cryptocurrency for another.`,
      buttonAction: '',
      label: t('features.swapNow'),
      action: () => {
        push('/swap')
      },
    },
  }

  return (
    <>
      {/* desktop view */}
      <div className='mt-24 hidden space-x-8 lg:flex'>
        <FeatureScroller setFeature={setFeature} currentFeatureIndex={features.findIndex(item => item === feature)} />

        <div
          id='feature-wrapper'
          className='group relative flex w-full items-center justify-between gap-x-12 overflow-hidden rounded-3xl bg-neutral-950 p-10 xl:gap-x-[115px] xl:p-20'
        >
          <div className='relative z-10 w-full max-w-[400px] flex-1'>
            <motion.div
              initial={{ opacity: 0, filter: 'blur(12px)' }}
              animate={{ opacity: 1, filter: 'blur(0px)' }}
              transition={{ duration: 0.4, ease: 'linear' }}
              key={`${feature}-heading`}
            >
              <Heading
                headingExtraSytles='lg:text-4xl lg:leading-[40px] xl:text-[45px] xl:leading-[56px]'
                heading={t(featuresInfo[feature].heading)}
                title={t(featuresInfo[feature].title)}
              />
            </motion.div>
            <motion.p
              initial={{ opacity: 0, filter: 'blur(10px)' }}
              animate={{ opacity: 1, filter: 'blur(0px)' }}
              transition={{ duration: 0.4, delay: 0.1, ease: 'easeOut' }}
              key={`${feature}-desc`}
              className='mt-4 leading-6 text-neutral-300'
            >
              {t(featuresInfo[feature].description)}
            </motion.p>
            <motion.div
              initial={{ opacity: 0, filter: 'blur(10px)' }}
              animate={{ opacity: 1, filter: 'blur(0px)' }}
              transition={{ duration: 0.4, delay: 0.1, ease: 'easeOut' }}
              key={`${feature}-cta`}
            >
              <TrailingButton onClick={featuresInfo[feature].action} className='mt-10'>
                {t(featuresInfo[feature].label)}
              </TrailingButton>
            </motion.div>
          </div>
          <motion.div
            initial={{ opacity: 0, filter: 'blur(12px)' }}
            animate={{ opacity: 1, filter: 'blur(0px)' }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
            key={`${feature}-section`}
            className={cn('relative z-20 flex h-[410px] flex-1 flex-col', {
              'items-center justify-center': feature !== 'introduction',
            })}
          >
            <FeatureIllustration feature={feature} />
          </motion.div>
          {feature !== 'project_core' && (
            <>
              {/* <HomeImage
                alt='dotter grid'
                src='/images/home/stats/stats21.png'
                key={feature}
                className='absolute right-0 h-[600px] w-4/6 opacity-0 transition-opacity duration-[600ms] group-hover:opacity-100'
              /> */}
              <div className='absolute right-[20%] h-[275px] w-[275px] rounded-full bg-primary-600/35 blur-[220px] filter' />
            </>
          )}
          <div className='absolute left-0 top-0 h-[275px] w-[275px] rounded-full bg-primary-600/35 blur-[220px] filter' />
          <div className='absolute bottom-0 right-0 h-[275px] w-[275px] rounded-full bg-primary-600/35 blur-[220px] filter' />
        </div>
      </div>

      {/* mobile view */}
      <div className='w-full lg:hidden'>
        {Object.keys(featuresInfo).map((data, idx) => {
          const item = featuresInfo[data]

          return (
            <div className={cn('py-12')} key={`${idx}-feature-mobile`}>
              <div className='relative z-10 w-full'>
                <Heading title={item.title} heading={item.heading} />
                <p className='pt-6 leading-6 text-neutral-300'>{item.description}</p>
              </div>
              <div className='relative mt-14 flex w-full flex-col items-center justify-center'>
                {item === featuresInfo.introduction && <IntroductionIllustration />}
                {item === featuresInfo.stake_and_earn && <StakeAndEarn noAnimation />}
                {item === featuresInfo.project_core && <ProjectCore />}
                <div
                  className={cn(
                    'pointer-events-none absolute z-0 h-[161.071px] w-[161.071px] bg-secondary-600 opacity-[0.35] blur-[128px] filter',
                    idx === 2 ? 'hidden' : '',
                  )}
                />
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}
