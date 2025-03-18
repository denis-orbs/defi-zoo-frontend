'use client'

import React from 'react'

import { Manager } from '@/state/pools/types'

import DefiedgeAdd from './DefiedgeAdd'
import GammaAdd from './GammaAdd'
import IchiAdd from './IchiAdd'

export default function FusionAdd({ strategy, isModal, isAdd }) {
  return (
    <>
      {strategy?.manager === Manager.ICHI ? (
        <IchiAdd strategy={strategy} isModal={isModal} isAdd={isAdd} />
      ) : strategy?.manager === Manager.DEFIEDGE ? (
        <DefiedgeAdd strategy={strategy} isModal={isModal} isAdd={isAdd} />
      ) : (
        <GammaAdd strategy={strategy} isModal={isModal} isAdd={isAdd} />
      )}
    </>
  )
}
