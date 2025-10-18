'use client'

import { useSearchParams } from 'next/navigation'
import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { unichain } from 'viem/chains'
import { useChainId } from 'wagmi'

import CatexTutorialModal from '@/components/modal/CatexTutorial'
import IonexTutorialModal from '@/components/modal/IonexTutorial'
import { FeatureFlag, isFeatureEnabled, plasma } from '@/config'

interface OnboardingContextType {
  // we can add more onboarding-related state here if needed
}

const OnboardingContext = createContext<OnboardingContextType | undefined>(undefined)

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const searchParams = useSearchParams()
  const chainId = useChainId()
  const [ionexTutorialOpen, setIonexTutorialOpen] = useState(false)
  const [catexTutorialOpen, setCatexTutorialOpen] = useState(false)

  useEffect(() => {
    const onboardingParam = searchParams?.get('onboarding')
    const isOnboardingEnabled = isFeatureEnabled(chainId, FeatureFlag.Onboarding)

    if (isOnboardingEnabled && onboardingParam === 'tutorial') {
      if (chainId === plasma.id) {
        setIonexTutorialOpen(true)
      } else if (chainId === unichain.id) {
        setCatexTutorialOpen(true)
      }
    }
  }, [searchParams, chainId])

  const closeIonexTutorial = () => setIonexTutorialOpen(false)
  const closeCatexTutorial = () => setCatexTutorialOpen(false)

  const contextValue = useMemo(() => ({}), [])

  return (
    <OnboardingContext.Provider value={contextValue}>
      <IonexTutorialModal isOpen={ionexTutorialOpen} closeModal={closeIonexTutorial} />
      <CatexTutorialModal isOpen={catexTutorialOpen} closeModal={closeCatexTutorial} />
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
