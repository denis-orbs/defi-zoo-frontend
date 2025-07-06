'use client'

import React from 'react'

import StrategyRenderer from '@/components/addLiquidity/strategies/StrategyRenderer'
import { Manager, PoolVariant } from '@/state/pools/types'

import DefiedgeAdd from './DefiedgeAdd'
import GammaAdd from './GammaAdd'
import IchiAdd from './IchiAdd'

export default function FusionAdd({ strategy, isModal, isAdd }) {
  return (
    <>
      {strategy?.manager === Manager.ICHI && <IchiAdd strategy={strategy} isModal={isModal} isAdd={isAdd} />}
      {strategy?.manager === Manager.DEFIEDGE && <DefiedgeAdd strategy={strategy} isModal={isModal} isAdd={isAdd} />}
      {(strategy?.manager === Manager.GAMMA ||
        strategy?.manager === Manager.STEER ||
        strategy?.manager === Manager.CLIP) &&
        strategy?.variant === PoolVariant.ALGEBRAV3 && <GammaAdd strategy={strategy} isModal={isModal} isAdd={isAdd} />}
      {strategy?.manager === Manager.GAMMA && strategy?.variant === PoolVariant.UNIV4 && (
        <div className='inline-flex w-full flex-col gap-5 p-3 lg:px-6'>
          <StrategyRenderer pool={strategy} />
        </div>
      )}
    </>
  )
}
