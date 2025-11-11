'use client'

import React from 'react'
import { tac, unichain } from 'viem/chains'
import { useChainId } from 'wagmi'

import { injective, injectiveEvmTestnet, plasma } from '@/config'
import Hero from '@/modules/Home/Hero'

import Community from './Community'
import Ecosystem from './Ecosystem'
import Introducing from './Introducing'
import Perps from './Perps'
import Promotions from './Promotions'
import Stats from './Stats'
import { Features } from './Stats/Features'
import FeaturesV2 from './Stats/FeaturesV2'
import HowWorks from './Stats/HowWorks'

function Home() {
  const chainId = useChainId()

  const defaultComponents = [Stats, Ecosystem, Features, Community]
  const componentsByChain = {
    [injective.id]: [Introducing, FeaturesV2, HowWorks, Community],
    [injectiveEvmTestnet.id]: [Ecosystem, Features, Community],
    [unichain.id]: [Ecosystem, Features, Community],
    [plasma.id]: [Perps, Features, FeaturesV2, Community],
    [tac.id]: [Stats, Promotions, Introducing, FeaturesV2, HowWorks, Community],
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
