'use client'

import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import AddLiquidity from '@/components/common/AddLiquidity'
import Modal from '@/components/modal'

export default function AddLiquidityModal({ popup, setPopup }) {
  const [currentStep, setCurrentStep] = useState(0)
  const { t } = useTranslation()

  const STEPS = [t('Select Pair'), t('Choose Strategy'), t('Add Liquidity')]

  return (
    <Modal
      isOpen={popup}
      closeModal={() => {
        setPopup(false)
      }}
      title={STEPS[currentStep]}
      isBack={currentStep > 0}
      onClickHandler={() => {
        if (currentStep > 0) {
          setCurrentStep(currentStep - 1)
        }
      }}
      onAfterClose={() => setCurrentStep(0)}
    >
      <AddLiquidity currentStep={currentStep} setCurrentStep={setCurrentStep} isModal />
    </Modal>
  )
}
