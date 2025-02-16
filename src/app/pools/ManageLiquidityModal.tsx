'use client'

import React, { useState } from 'react'

import AddLiquidity from '@/components/common/AddLiquidity'
import Modal from '@/components/modal'

const ADD_STEPS = ['Select Pair', 'Choose Strategy', 'Add Liquidity']

export default function ManageLiquidityModal({ popup, setPopup, pool = null, isSingleDeposit = false }) {
  // Start at step 2 if pool is provided, step 1 otherwise
  const [currentStep, setCurrentStep] = useState(isSingleDeposit ? 2 : 1)

  return (
    <Modal
      isOpen={popup}
      closeModal={() => {
        setPopup(false)
        setCurrentStep(isSingleDeposit ? 2 : 1)
      }}
      title={pool ? pool.symbol : ADD_STEPS[currentStep]}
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
