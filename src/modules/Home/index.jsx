'use client'

import React from 'react'
import { useChainId } from 'wagmi'

import { FeatureFlag, isFeatureEnabled } from '@/config'
import Hero from '@/modules/Home/Hero'

// import Build from './Build'
import Community from './Community'
import Ecosystem from './Ecosystem'
import Stats from './Stats'
import { Features } from './Stats/Features'
import FeaturesV2 from './Stats/FeaturesV2'

// import Updates from './Updates'

function Home() {
  const chainId = useChainId()
  const showStatsFlag = isFeatureEnabled(chainId, FeatureFlag.showHomepageBannerState)
  const showEcosystemFlag = isFeatureEnabled(chainId, FeatureFlag.showHomepageEcosystemState)
  const showFeaturesFlag = isFeatureEnabled(chainId, FeatureFlag.showHomepageFeaturesState)
  const showFeaturesV2Flag = isFeatureEnabled(chainId, FeatureFlag.showHomepageFeaturesV2State)
  return (
    <>
      <Hero />
      <div className='relative'>
        {showStatsFlag && <Stats />}
        {/* Removing stars to see if this has been impacting performance */}
        {/* <StatsStars className='absolute inset-0 left-0 top-0 h-[179px] w-full max-w-full -translate-x-[46%] md:-top-4 md:h-[279px] md:-translate-x-1/2 lg:left-1/2' /> */}
      </div>
      {showEcosystemFlag && <Ecosystem />}
      <div className='relative z-40 mx-auto max-w-full overflow-hidden px-10 lg:max-w-[1152px] xl:px-0'>
        {showFeaturesFlag && <Features />}
        {showFeaturesV2Flag && <FeaturesV2 />}
      </div>
      {/* <Scenes />
      <Build />
      <Updates /> */}
      <Community />
    </>
  )
}

export default Home
