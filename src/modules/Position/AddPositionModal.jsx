'use client'

import React, { useMemo } from 'react'

import AddLiquidity from '@/components/common/AddLiquidity'
import Modal from '@/components/modal'
import { Manager } from '@/state/pools/types'

export default function AddPositionModal({ popup, setPopup, strategy }) {
  // console.log('strategy', strategy)
  const currentStep = useMemo(
    () => (strategy.fusion || strategy.gamma || strategy.manager === Manager.CLASSIC ? 1 : 2),
    [strategy],
  )

  return (
    <Modal
      isOpen={popup}
      title='Add Liquidity'
      closeModal={() => {
        setPopup(false)
      }}
    >
      <AddLiquidity pool={strategy} currentStep={currentStep} isModal isAdd />
    </Modal>
  )
}
