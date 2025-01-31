'use client'

import React from 'react'

import DefiedgeAdd from './DefiedgeAdd'
import GammaAdd from './GammaAdd'
import IchiAdd from './IchiAdd'
import SteerAdd from './SteerAdd'

export default function FusionAdd({ strategy, isModal, isAdd }) {
  console.log('strategy', strategy)
  return (
    <>
      {strategy.title.includes('Yield') ? (
        <IchiAdd strategy={strategy} isModal={isModal} isAdd={isAdd} />
      ) : strategy.title.includes('DefiEdge') ? (
        <DefiedgeAdd strategy={strategy} isModal={isModal} isAdd={isAdd} />
      ) : strategy.title.includes('Steer') ? (
        <SteerAdd strategy={strategy} isModal={isModal} isAdd={isAdd} />
      ) : (
        <GammaAdd strategy={strategy} isModal={isModal} isAdd={isAdd} />
      )}
    </>
  )
}
