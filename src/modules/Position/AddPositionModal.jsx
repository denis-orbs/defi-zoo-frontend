'use client'

import React, { useMemo } from 'react'

import AddLiquidity from '@/components/common/AddLiquidity'
import Modal from '@/components/modal'

export default function AddPositionModal({ popup, setPopup, strategy }) {
  console.log(strategy)
  const currentStep = useMemo(() => (strategy.fusion || strategy.gamma ? 1 : 2), [strategy])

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
