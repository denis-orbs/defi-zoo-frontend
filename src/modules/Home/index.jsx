import React from 'react'

import Hero from '@/modules/Home/Hero'

// import Build from './Build'
import Community from './Community'
// import Ecosystem from './Ecosystem'
// import Scenes from './Scenes'
import Stats from './Stats'
// import Updates from './Updates'

function Home() {
  return (
    <>
      <Hero />
      <Stats />
      {/* <Ecosystem />
      <Scenes />
      <Build />
      <Updates /> */}
      <Community />
    </>
  )
}

export default Home
