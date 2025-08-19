'use client'

import { useSearchParams } from 'next/navigation'
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { useChainId } from 'wagmi'

import Tutorial1Modal from '@/components/modal/Tutorial1Modal'
import Tutorial2Modal from '@/components/modal/Tutorial2Modal'
import { FeatureFlag, isFeatureEnabled } from '@/config'

interface OnboardingContextType {
  // we can add more onboarding-related state here if needed
}

const OnboardingContext = createContext<OnboardingContextType | undefined>(undefined)

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const searchParams = useSearchParams()
  const chainId = useChainId()
  const [tutorial1Open, setTutorial1Open] = useState(false)
  const [tutorial2Open, setTutorial2Open] = useState(false)

  useEffect(() => {
    const onboardingParam = searchParams?.get('onboarding')
    const isOnboardingEnabled = isFeatureEnabled(chainId, FeatureFlag.Onboarding)

    if (isOnboardingEnabled && onboardingParam === 'tutorial') {
      setTutorial1Open(true)
      setTutorial2Open(false)
    } /* else if (isOnboardingEnabled && onboardingParam === 'tutorial2') {
      setTutorial1Open(false)
      setTutorial2Open(true)
    } else {
      setTutorial1Open(false)
      setTutorial2Open(false)
    } */
  }, [searchParams, chainId])

  const closeTutorial1 = () => setTutorial1Open(false)
  const closeTutorial2 = () => setTutorial2Open(false)

  const contextValue = useMemo(() => ({}), [])

  return (
    <OnboardingContext.Provider value={contextValue}>
      <Tutorial1Modal isOpen={tutorial1Open} closeModal={closeTutorial1} />
      <Tutorial2Modal isOpen={tutorial2Open} closeModal={closeTutorial2} />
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
