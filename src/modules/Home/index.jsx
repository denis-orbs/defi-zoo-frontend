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

// import Updates from './Updates'

function Home() {
  const chainId = useChainId()
  const showStatsFlag = isFeatureEnabled(chainId, FeatureFlag.showHomepageBannerState)
  return (
    <>
      <Hero />
      {showStatsFlag && <Stats />}
      <Ecosystem />
      <div className='relative z-40 mx-auto max-w-full overflow-hidden px-10 lg:max-w-[1152px] xl:px-0'>
        <Features />
      </div>
      {/* <Scenes />
      <Build />
      <Updates /> */}
      <Community />
    </>
  )
}

export default Home
