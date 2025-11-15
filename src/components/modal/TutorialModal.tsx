'use client'

import Image from 'next/image'
import { useRouter } from 'next/navigation'
import React, { useMemo, useState } from 'react'
import ReactModal from 'react-modal'

import { TextIconButton } from '@/components/buttons/IconButton'
import { projectContent } from '@/config/content'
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
} from './tutorial-bodies'

interface TutorialModalProps {
  isOpen: boolean
  closeModal: () => void
  chainId: number
}

type TutorialType =
  | 'home'
  | 'introduction'
  | 'perpsTrading'
  | 'provideLiquidity'
  | 'swapping'
  | 'lockAndVote'
  | 'earnOptions'

export default function TutorialModal({ isOpen, closeModal, chainId }: TutorialModalProps) {
  const { currentColors } = useProject()
  const { push } = useRouter()
  const onboardingConfig = projectContent[chainId as keyof typeof projectContent]?.onboarding

  const [currentTutorial, setCurrentTutorial] = useState<TutorialType>('home')
  const [currentStep, setCurrentStep] = useState(1)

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
    if (tutorial === 'introduction' && onboardingConfig?.tutorials.introduction?.steps) {
      return onboardingConfig.tutorials.introduction.steps.length
    }
    return 1
  }

  const handleFinish = (tutorialType: TutorialType) => {
    const tutorial = onboardingConfig?.tutorials[tutorialType]
    if (tutorial?.route) {
      push(tutorial.route)
    } else if (tutorial?.externalLinkUrl) {
      window.open(tutorial.externalLinkUrl, '_blank')
    }
    closeModal()
  }

  const customStyles = useMemo(
    () => ({
      overlay: {
        position: 'fixed' as const,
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
            flexDirection: 'column' as const,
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
            overflowX: 'hidden' as const,
          },
    }),
    [currentColors],
  )

  if (!onboardingConfig) {
    return null
  }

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
          src={onboardingConfig.bannerImage}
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
        <TutorialHome
          content={onboardingConfig.home}
          availableTutorials={onboardingConfig.availableTutorials}
          onSelectTutorial={handleSelectTutorial}
        />
      )}

      {currentTutorial === 'introduction' && onboardingConfig.tutorials.introduction && (
        <IntroductionTutorial
          content={onboardingConfig.tutorials.introduction}
          currentStep={currentStep}
          totalSteps={getTutorialSteps('introduction')}
          onNext={handleNext}
          onFinish={() => handleFinish('introduction')}
          onBackToStart={handleBackToStart}
        />
      )}

      {currentTutorial === 'perpsTrading' && onboardingConfig.tutorials.perpsTrading && (
        <PerpsTradingTutorial
          content={onboardingConfig.tutorials.perpsTrading}
          onFinish={() => handleFinish('perpsTrading')}
          onBackToStart={handleBackToStart}
        />
      )}

      {currentTutorial === 'provideLiquidity' && onboardingConfig.tutorials.provideLiquidity && (
        <ProvideLiquidityTutorial
          content={onboardingConfig.tutorials.provideLiquidity}
          onFinish={() => handleFinish('provideLiquidity')}
          onBackToStart={handleBackToStart}
        />
      )}

      {currentTutorial === 'swapping' && onboardingConfig.tutorials.swapping && (
        <SwappingTutorial
          content={onboardingConfig.tutorials.swapping}
          onFinish={() => handleFinish('swapping')}
          onBackToStart={handleBackToStart}
        />
      )}

      {currentTutorial === 'lockAndVote' && onboardingConfig.tutorials.lockAndVote && (
        <LockAndVoteTutorial
          content={onboardingConfig.tutorials.lockAndVote}
          onFinish={() => handleFinish('lockAndVote')}
          onBackToStart={handleBackToStart}
        />
      )}

      {currentTutorial === 'earnOptions' && onboardingConfig.tutorials.earnOptions && (
        <EarnOptionsTutorial
          content={onboardingConfig.tutorials.earnOptions}
          onFinish={() => handleFinish('earnOptions')}
          onBackToStart={handleBackToStart}
        />
      )}
    </ReactModal>
  )
}
