'use client'

import { useSearchParams } from 'next/navigation'
import { createContext, useContext, useEffect, useMemo, useState } from 'react'

import Tutorial1Modal from '@/components/modal/Tutorial1Modal'
import Tutorial2Modal from '@/components/modal/Tutorial2Modal'

interface OnboardingContextType {
  // we can add more onboarding-related state here if needed
}

const OnboardingContext = createContext<OnboardingContextType | undefined>(undefined)

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const searchParams = useSearchParams()
  const [tutorial1Open, setTutorial1Open] = useState(false)
  const [tutorial2Open, setTutorial2Open] = useState(false)

  useEffect(() => {
    const onboardingParam = searchParams?.get('onboarding')

    if (onboardingParam === 'tutorial1') {
      setTutorial1Open(true)
      setTutorial2Open(false)
    } else if (onboardingParam === 'tutorial2') {
      setTutorial1Open(false)
      setTutorial2Open(true)
    } else {
      setTutorial1Open(false)
      setTutorial2Open(false)
    }
  }, [searchParams])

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
