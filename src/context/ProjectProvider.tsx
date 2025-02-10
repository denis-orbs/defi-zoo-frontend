'use client'

import { createContext, useContext, useEffect, useMemo } from 'react'
import { useAccount, useChainId } from 'wagmi'

import NetworkSwitchModal from '@/components/modal/NetworkSwitchModal'
import {
  colorThemes,
  defaultChainId,
  FeatureFlag,
  isDefiZoo,
  ProjectConfig,
  projectContent,
  SUPPORTED_CHAIN_IDS,
  SupportedChainIds,
  ThemeColors,
} from '@/config'
import FEATURE_FLAGS from '@/config/featureFlag'

interface ProjectContextType {
  // Current colors should only be used when you cant update the color of an element with tailwind.
  currentColors: ThemeColors
  currentProject: ProjectConfig
  currentFeatures: Partial<Record<FeatureFlag, boolean>>
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined)

export function ProjectProvider({ children }: { children: React.ReactNode }) {
  const chainId = useChainId() as SupportedChainIds
  const { chainId: accountChainId } = useAccount()

  useEffect(() => {
    document.documentElement.classList.remove(...SUPPORTED_CHAIN_IDS.map(id => `theme-${id}`))
    document.documentElement.classList.add(`theme-${chainId}`)
  }, [chainId])

  const value = useMemo(
    () => ({
      currentColors: colorThemes[chainId],
      currentProject: projectContent[chainId],
      currentFeatures: FEATURE_FLAGS[chainId],
    }),
    [chainId],
  )

  const allowedChains = isDefiZoo ? SUPPORTED_CHAIN_IDS : [defaultChainId]
  const chainIdToCheck = accountChainId ?? chainId

  return (
    <ProjectContext.Provider value={value}>
      <NetworkSwitchModal
        isOpen={!allowedChains.includes(chainIdToCheck as SupportedChainIds)}
        closeModal={() => {}}
        allowedChains={allowedChains}
      />
      {children}
    </ProjectContext.Provider>
  )
}

export function useProject() {
  const context = useContext(ProjectContext)
  if (context === undefined) {
    throw new Error('useProject must be used within a ProjectProvider')
  }
  return context
}
