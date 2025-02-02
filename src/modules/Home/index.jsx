import React from 'react'

import Hero from '@/modules/Home/Hero'

// import Build from './Build'
import Community from './Community'
import Ecosystem from './Ecosystem'
import Stats from './Stats'
import { Features } from './Stats/Features'

// import Updates from './Updates'

function Home() {
  return (
    <>
      <Hero />
      <Stats />
      <Ecosystem />
      <div className='relative z-40 mx-auto max-w-[1152px] px-10 xl:px-0'>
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
