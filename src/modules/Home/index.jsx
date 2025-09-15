'use client'

import React from 'react'
import { tac, unichain } from 'viem/chains'
import { useChainId } from 'wagmi'

import Hero from '@/modules/Home/Hero'

import Community from './Community'
import Ecosystem from './Ecosystem'
import Stats from './Stats'
import { Features } from './Stats/Features'
import FeaturesV2 from './Stats/FeaturesV2'
import HowWorks from './Stats/HowWorks'

function Home() {
  const chainId = useChainId()

  const defaultComponents = [Stats, Ecosystem, Features, Community]
  const componentsByChain = {
    [unichain.id]: [Ecosystem, Features, Community],
    [tac.id]: [Features, Stats, HowWorks, Ecosystem, FeaturesV2, Community],
  }
  const components = componentsByChain[chainId] || defaultComponents

  return (
    <>
      <Hero />
      {components.map((Comp, i) => (
        <Comp key={`component-${i}`} />
      ))}
    </>
  )
}

export default Home
