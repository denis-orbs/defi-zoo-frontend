'use client'

import { useSearchParams } from 'next/navigation'
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useChainId } from 'wagmi'

import TutorialModal from '@/components/modal/TutorialModal'
import { FeatureFlag, isFeatureEnabled } from '@/config'

interface OnboardingContextType {
  // we can add more onboarding-related state here if needed
}

const OnboardingContext = createContext<OnboardingContextType | undefined>(undefined)

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const searchParams = useSearchParams()
  const chainId = useChainId()
  const [tutorialOpen, setTutorialOpen] = useState(false)

  useEffect(() => {
    const onboardingParam = searchParams?.get('onboarding')
    const isOnboardingEnabled = isFeatureEnabled(chainId, FeatureFlag.Onboarding)

    if (isOnboardingEnabled && onboardingParam === 'tutorial') {
      setTutorialOpen(true)
    }
  }, [searchParams, chainId])

  const closeTutorial = () => setTutorialOpen(false)

  const contextValue = useMemo(() => ({}), [])

  return (
    <OnboardingContext.Provider value={contextValue}>
      <TutorialModal isOpen={tutorialOpen} closeModal={closeTutorial} chainId={chainId} />
      {children}
    </OnboardingContext.Provider>
  )
}

export function useOnboarding() {
  const context = useContext(OnboardingContext)
  if (context === undefined) {
    throw new Error('useOnboarding must be used within an OnboardingProvider')
  }
  return context
}
