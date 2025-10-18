'use client'

import Image from 'next/image'
import { useRouter } from 'next/navigation'
import React, { useMemo, useState } from 'react'
import ReactModal from 'react-modal'

import { TextIconButton } from '@/components/buttons/IconButton'
import { useProject } from '@/context/ProjectProvider'
import { isSmallScreen } from '@/lib/utils'
import { XIcon } from '@/svgs'

import {
  EarnOptionsTutorial,
  IntroductionTutorial,
  LockAndVoteTutorial,
  PerpsTradingTutorial,
  ProvideLiquidityTutorial,
  SwappingTutorial,
  TutorialHome,
} from './ionex-tutorial-bodies/index'

interface IonexTutorialModalProps {
  isOpen: boolean
  closeModal: () => void
}

type TutorialType =
  | 'home'
  | 'introduction'
  | 'perpsTrading'
  | 'provideLiquidity'
  | 'swapping'
  | 'lockAndVote'
  | 'earnOptions'

export default function IonexTutorialModal({ isOpen, closeModal }: IonexTutorialModalProps) {
  const { currentColors } = useProject()
  const [currentTutorial, setCurrentTutorial] = useState<TutorialType>('home')
  const [currentStep, setCurrentStep] = useState(1)
  const { push } = useRouter()

  const handleSelectTutorial = (tutorial: string) => {
    setCurrentTutorial(tutorial as TutorialType)
    setCurrentStep(1)
  }

  const handleNext = () => {
    setCurrentStep(prev => prev + 1)
  }

  const handleBackToStart = () => {
    setCurrentTutorial('home')
    setCurrentStep(1)
  }

  const getTutorialSteps = (tutorial: TutorialType): number => {
    switch (tutorial) {
      case 'introduction':
        return 3
      default:
        return 1
    }
  }

  const customStyles = useMemo(
    () => ({
      overlay: {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(15, 13, 9, 0.95)',
        zIndex: 60,
      },
      content: isSmallScreen()
        ? {
            margin: '0 auto',
            width: '90%',
            inset: '0px',
            height: 'fit-content',
            border: `1px solid ${currentColors.primary[800]}`,
            borderRadius: '12px',
            backgroundColor: currentColors.neutral[950],
            background: currentColors.neutral[950],
            padding: '0px',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'auto',
            transform: 'translate(0px, 64px)',
          }
        : {
            top: '50%',
            left: '50%',
            right: 'auto',
            bottom: 'auto',
            width: '540px',
            height: 'fit-content',
            background: currentColors.neutral[950],
            maxHeight: '90%',
            marginRight: '-50%',
            transform: 'translate(-50%, -50%)',
            border: `1px solid ${currentColors.primary[800]}`,
            borderRadius: '12px',
            backgroundColor: currentColors.neutral[950],
            padding: '0px',
            overflowX: 'hidden',
          },
    }),
    [currentColors],
  )

  return (
    <ReactModal
      isOpen={isOpen}
      onRequestClose={closeModal}
      closeTimeoutMS={100}
      ariaHideApp={false}
      autoFocus={false}
      style={customStyles}
    >
      <div className='relative'>
        <Image
          src='/images/tutorial/ionex-banner.png'
          alt='Tutorial'
          width={540}
          height={100}
          className='w-full lg:max-w-[540px]'
        />
        <TextIconButton
          className='absolute right-0 top-0 hover:bg-transparent active:!outline-none'
          Icon={XIcon}
          onClick={closeModal}
        />
      </div>
      {currentTutorial === 'home' && (
        <>
          <TutorialHome onSelectTutorial={handleSelectTutorial} />
        </>
      )}

      {currentTutorial === 'introduction' && (
        <IntroductionTutorial
          currentStep={currentStep}
          totalSteps={getTutorialSteps('introduction')}
          onNext={handleNext}
          onFinish={closeModal}
          onBackToStart={handleBackToStart}
        />
      )}

      {currentTutorial === 'perpsTrading' && (
        <PerpsTradingTutorial
          onFinish={() => {
            push('/perps')
            closeModal()
          }}
          onBackToStart={handleBackToStart}
        />
      )}

      {currentTutorial === 'provideLiquidity' && (
        <ProvideLiquidityTutorial
          onFinish={() => {
            push('/pools')
            closeModal()
          }}
          onBackToStart={handleBackToStart}
        />
      )}

      {currentTutorial === 'swapping' && (
        <SwappingTutorial
          onFinish={() => {
            push('/swap')
            closeModal()
          }}
          onBackToStart={handleBackToStart}
        />
      )}

      {currentTutorial === 'lockAndVote' && (
        <LockAndVoteTutorial
          onFinish={() => {
            push('/dashboard/lock')
            closeModal()
          }}
          onBackToStart={handleBackToStart}
        />
      )}

      {currentTutorial === 'earnOptions' && (
        <EarnOptionsTutorial
          onFinish={() => {
            push('/dashboard/options')
            closeModal()
          }}
          onBackToStart={handleBackToStart}
        />
      )}
    </ReactModal>
  )
}
