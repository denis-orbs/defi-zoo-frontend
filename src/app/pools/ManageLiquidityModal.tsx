'use client'

import React, { useState } from 'react'

import AddLiquidity from '@/components/common/AddLiquidity'
import Modal from '@/components/modal'

export default function ManageLiquidityModal({
  popup,
  setPopup,
  setSelectedPool,
  pool = null,
  isSingleDeposit = false,
}) {
  const [currentStep, setCurrentStep] = useState(isSingleDeposit ? 2 : 1)

  return (
    <Modal
      isOpen={popup}
      closeModal={() => {
        setPopup(false)
        setSelectedPool(null)
        setCurrentStep(isSingleDeposit ? 2 : 1)
      }}
      title={pool ? pool.symbol : 'Add Liquidity'}
      isBack={!pool && currentStep > 1}
      onClickHandler={() => {
        if (currentStep > 1) {
          setCurrentStep(currentStep - 1)
        }
      }}
      onAfterClose={() => {
        setCurrentStep(isSingleDeposit ? 2 : 1)
      }}
      zIndex={50}
      isIntl={false}
      background='bg-neutral-900'
    >
      <AddLiquidity
        pool={pool}
        currentStep={currentStep}
        setCurrentStep={setCurrentStep}
        isModal
        isAdd={isSingleDeposit}
      />
    </Modal>
  )
}
